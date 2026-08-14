import shutil
import os

DB_PATH = os.getenv("DB_PATH", "./supply_chain.db")
BACKUP_PATH = os.getenv("BACKUP_PATH", "./supply_chain_backup.db")


def create_backup() -> dict:
    if not os.path.exists(DB_PATH):
        return {"success": False, "message": "Database file not found."}
    shutil.copy2(DB_PATH, BACKUP_PATH)
    return {"success": True, "message": "Backup created successfully."}


def backup_exists() -> bool:
    return os.path.exists(BACKUP_PATH)


def get_backup_path() -> str:
    return BACKUP_PATH
