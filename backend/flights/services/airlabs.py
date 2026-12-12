import requests
from django.conf import settings


AIRLABS_URL = "https://airlabs.co/api/v9/flight"


def get_flight_status(flight_number):
    api_key = settings.AIRLABS_API_KEY

    if not api_key:
        raise ValueError("AirLabs API key is not configured.")

    params = {
        "flight_iata": flight_number.strip().upper(),
        "api_key": api_key,
    }

    try:
        response = requests.get(
            AIRLABS_URL,
            params=params,
            timeout=15,
        )
        response.raise_for_status()
        data = response.json()

    except requests.exceptions.RequestException as error:
        raise Exception("Unable to connect to AirLabs.") from error

    error_data = data.get("error")

    if error_data:
        message = (
            error_data.get("message", "")
            if isinstance(error_data, dict)
            else str(error_data)
        )

        if "not found" in message.lower() or "no flight" in message.lower():
            return None

        raise Exception(message or "AirLabs API error.")

    return data.get("response")
