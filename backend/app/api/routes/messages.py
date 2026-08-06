from fastapi import APIRouter, Depends
from sqlmodel import Session, select

from app.core.database import get_session
from app.api.deps import get_current_user, resolve_company_scope
from app.models.message import MessageChannel, Message
from app.models.user import User
from app.schemas.comms import MessageCreate, MessageRead

router = APIRouter(prefix="/api/messages", tags=["messages"])


def _get_or_create_channel(session: Session, company_id: int) -> MessageChannel:
    channel = session.exec(select(MessageChannel).where(MessageChannel.company_id == company_id)).first()
    if not channel:
        channel = MessageChannel(company_id=company_id)
        session.add(channel)
        session.commit()
        session.refresh(channel)
    return channel


@router.get("", response_model=list[MessageRead])
def list_messages(
    company_id: int | None = None,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    scoped_company_id = resolve_company_scope(current_user, company_id)
    channel = _get_or_create_channel(session, scoped_company_id)
    messages = session.exec(
        select(Message).where(Message.channel_id == channel.id).order_by(Message.created_at)
    ).all()
    return messages


@router.post("", response_model=MessageRead)
def send_message(
    payload: MessageCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    scoped_company_id = resolve_company_scope(current_user, payload.company_id)
    channel = _get_or_create_channel(session, scoped_company_id)
    message = Message(
        channel_id=channel.id,
        sender_user_id=current_user.id,
        sender_name=current_user.full_name,
        sender_role=current_user.role,
        body=payload.body,
    )
    session.add(message)
    session.commit()
    session.refresh(message)
    return message
