import { AccessToken } from "livekit-server-sdk";

export const handler = async (event) => {
	  const apiKey = process.env.LIVEKIT_API_KEY;
	  const apiSecret = process.env.LIVEKIT_API_SECRET;

	  if (!apiKey || !apiSecret) {
		      return {
			            statusCode: 500,
			            headers: { "Content-Type": "text/plain" },
			            body: "Missing LIVEKIT_API_KEY or LIVEKIT_API_SECRET environment variables",
			          };
		    }

	  const params = event.queryStringParameters || {};
	  const rawName = (params.name || "").trim();
	  const participantName = rawName || `guest-${Date.now()}`;
	  const roomName = (params.room || "auto-service-room").trim() || "auto-service-room";

	  const at = new AccessToken(apiKey, apiSecret, {
		      identity: participantName,
		      name: participantName,
		      ttl: "1h",
		    });

	  at.addGrant({
		      roomJoin: true,
		      room: roomName,
		      canPublish: true,
		      canSubscribe: true,
		      canPublishData: true,
		    });

	  const jwt = await at.toJwt();

	  return {
		      statusCode: 200,
		      headers: {
			            "Content-Type": "text/plain; charset=utf-8",
			            "Cache-Control": "no-store",
			          },
		      body: jwt,
		    };
};
