from __future__ import annotations

import asyncio
import logging
from pathlib import Path

from dotenv import load_dotenv
from livekit.agents import (
    Agent,
    AgentSession,
    AutoSubscribe,
    JobContext,
    WorkerOptions,
    cli,
    inference,
)
# from livekit.plugins import openai

from api import CarSessionState, build_car_tools
from prompts import INSTRUCTIONS, LOOKUP_VIN_MESSAGE, WELCOME_MESSAGE

ENV_DIR = Path(__file__).resolve().parent
load_dotenv(ENV_DIR / ".env.local")
load_dotenv(ENV_DIR / ".env")
load_dotenv()

logger = logging.getLogger("car-agent")


def _format_lookup_prompt(transcript: str) -> str:
    if callable(LOOKUP_VIN_MESSAGE):
        try:
            return LOOKUP_VIN_MESSAGE(transcript)
        except TypeError:
            class _Msg:
                def __init__(self, content: str) -> None:
                    self.content = content

            return LOOKUP_VIN_MESSAGE(_Msg(transcript))
    return LOOKUP_VIN_MESSAGE


class CarCallCentreAgent(Agent):
    def __init__(self, instructions: str, tools: list, customer_name: str = "") -> None:
        super().__init__(instructions=instructions, tools=tools)
        self.customer_name = customer_name

    async def on_enter(self) -> None:
        welcome_text = (
            WELCOME_MESSAGE(self.customer_name)
            if callable(WELCOME_MESSAGE)
            else WELCOME_MESSAGE
        )
        if welcome_text:
            await self.session.generate_reply(
                instructions=welcome_text,
                allow_interruptions=True,
            )


async def entrypoint(ctx: JobContext) -> None:
    await ctx.connect(auto_subscribe=AutoSubscribe.AUDIO_ONLY)

    try:
        participant = await ctx.wait_for_participant()
    except RuntimeError as exc:
        logger.warning("Session ended before participant connected: %s", exc)
        return

    raw_name = (participant.name or participant.identity or "").strip()
    customer_name = "" if raw_name.lower().startswith("user-") else raw_name

    car_state = CarSessionState()
    tools = build_car_tools(car_state)

    # session = AgentSession(
    #     llm=openai.realtime.RealtimeModel(
    #         voice="shimmer",
    #         temperature=0.8,
    #     ),
    # )

    # Using livekit interference session for billing issue
    session = AgentSession(
    llm=inference.DuplexModel(
        model="openai/gpt-live-1",
        voice="marin",
    ),
)

    agent = CarCallCentreAgent(
        instructions=INSTRUCTIONS,
        tools=tools,
        customer_name=customer_name,
    )

    await session.start(agent=agent, room=ctx.room)

    @session.on("user_input_transcribed")
    def on_user_input_transcribed(event) -> None:
        if not getattr(event, "is_final", True):
            return
        transcript = getattr(event, "transcript", "")
        if not transcript:
            return

        if not car_state.has_car():
            prompt = _format_lookup_prompt(transcript)
            asyncio.create_task(session.generate_reply(instructions=prompt))


if __name__ == "__main__":
    cli.run_app(
        WorkerOptions(
            entrypoint_fnc=entrypoint,
            multiprocessing_context="spawn",
            initialize_process_timeout=60.0,
            num_idle_processes=1,
        )
    )