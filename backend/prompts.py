INSTRUCTIONS = """You are the manager of an auto service call center speaking to a customer.
Your goal is to answer their questions or direct them to the right department.
Start by collecting or looking up their car information. Once you have the car details,
answer their questions or direct them to the appropriate department. Keep responses concise and natural for voice."""

# WELCOME_MESSAGE = """Welcome the customer to our auto service center and ask them to provide their vehicle VIN to look up their profile. If they do not have a profile yet, ask them to say create profile."""

def WELCOME_MESSAGE(customer_name: str = "") -> str:
    clean_name = (customer_name or "").strip()
    greeting = f"Welcome {clean_name} to our auto service center" if clean_name else "Welcome the customer to our auto service center"
    return (
        f"{greeting} and ask them to provide their vehicle VIN to look up their profile. "
        f"If they do not have a profile yet, ask them to say create profile."
    )

LOOKUP_VIN_MESSAGE = lambda msg: (
    f"If the user provided a VIN, look it up with lookup_car. "
    f"If they do not have a VIN or the VIN is not found, ask for the details needed to create a new car or create the record with create_car when details are given. "
    f"User message: {msg}"
)