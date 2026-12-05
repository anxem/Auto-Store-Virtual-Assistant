import asyncio
import enum
import logging
from typing import Annotated

from livekit.agents import RunContext, function_tool

from db_driver import DatabaseDriver

logger = logging.getLogger("user-data")
logger.setLevel(logging.INFO)

DB = DatabaseDriver()


class CarDetails(enum.Enum):
    VIN = "vin"
    Make = "make"
    Model = "model"
    Year = "year"


class CarSessionState:
    def __init__(self) -> None:
        self._car_details: dict[CarDetails, str | int] = {
            CarDetails.VIN: "",
            CarDetails.Make: "",
            CarDetails.Model: "",
            CarDetails.Year: "",
        }

    def get_car_str(self) -> str:
        return "".join(f"{key.value}: {value}\n" for key, value in self._car_details.items())

    def set_car(self, result) -> None:
        self._car_details = {
            CarDetails.VIN: result.vin,
            CarDetails.Make: result.make,
            CarDetails.Model: result.model,
            CarDetails.Year: result.year,
        }

    def has_car(self) -> bool:
        return bool(self._car_details[CarDetails.VIN])


def build_car_tools(state: CarSessionState) -> list:
    @function_tool
    async def lookup_car(
        context: RunContext,
        vin: Annotated[str, "The VIN of the car to look up"],
    ) -> str:
        """Look up a car by its VIN."""
        logger.info("lookup car - vin: %s", vin)
        result = await asyncio.to_thread(DB.get_car_by_vin, vin)
        if result is None:
            return "Car not found"

        state.set_car(result)
        return f"The car details are:\n{state.get_car_str()}"

    @function_tool
    async def get_car_details(context: RunContext) -> str:
        """Get the details of the current car."""
        logger.info("get car details")
        return f"The car details are:\n{state.get_car_str()}"

    @function_tool
    async def create_car(
        context: RunContext,
        vin: Annotated[str, "The VIN of the car"],
        make: Annotated[str, "The make of the car"],
        model: Annotated[str, "The model of the car"],
        year: Annotated[int, "The year of the car"],
    ) -> str:
        """Create a new car record."""
        logger.info("create car - vin: %s, make: %s, model: %s, year: %s", vin, make, model, year)
        result = await asyncio.to_thread(DB.create_car, vin, make, model, year)
        if result is None:
            return "Failed to create car"

        state.set_car(result)
        return "car created!"

    return [lookup_car, get_car_details, create_car]