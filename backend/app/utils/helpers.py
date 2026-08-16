from datetime import datetime

def format_datetime(dt: datetime) -> str:
    """Format datetime object into clean human readable string."""
    if not dt:
        return ""
    return dt.strftime("%b %d, %Y %I:%M %p")
