from datetime import datetime
from pydantic import BaseModel, ConfigDict


class FileAssetRead(BaseModel):
    id: int
    company_id: int
    project_id: int | None
    original_filename: str
    content_type: str
    size_bytes: int
    uploaded_by_name: str
    uploaded_by_role: str
    created_at: datetime
    download_url: str


class MessageCreate(BaseModel):
    company_id: int
    body: str


class MessageRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    channel_id: int
    sender_name: str
    sender_role: str
    body: str
    created_at: datetime
