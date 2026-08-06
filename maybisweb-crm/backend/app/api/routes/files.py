import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File as FileParam
from fastapi.responses import FileResponse
from sqlmodel import Session, select

from app.core.database import get_session
from app.core.config import settings
from app.api.deps import get_current_user, resolve_company_scope
from app.models.file_asset import FileAsset
from app.models.user import User
from app.schemas.comms import FileAssetRead

router = APIRouter(prefix="/api/files", tags=["files"])


def _to_read(asset: FileAsset) -> FileAssetRead:
    return FileAssetRead(
        id=asset.id,
        company_id=asset.company_id,
        project_id=asset.project_id,
        original_filename=asset.original_filename,
        content_type=asset.content_type,
        size_bytes=asset.size_bytes,
        uploaded_by_name=asset.uploaded_by_name,
        uploaded_by_role=asset.uploaded_by_role,
        created_at=asset.created_at,
        download_url=f"/api/files/{asset.id}/download",
    )


@router.get("", response_model=list[FileAssetRead])
def list_files(
    company_id: int | None = None,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    scoped_company_id = resolve_company_scope(current_user, company_id)
    files = session.exec(
        select(FileAsset).where(FileAsset.company_id == scoped_company_id).order_by(FileAsset.created_at.desc())
    ).all()
    return [_to_read(f) for f in files]


@router.post("", response_model=FileAssetRead)
async def upload_file(
    company_id: int,
    project_id: int | None = None,
    upload: UploadFile = FileParam(...),
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    scoped_company_id = resolve_company_scope(current_user, company_id)

    contents = await upload.read()
    ext = Path(upload.filename).suffix
    stored_name = f"{uuid.uuid4().hex}{ext}"
    dest = settings.UPLOADS_DIR / stored_name
    dest.write_bytes(contents)

    asset = FileAsset(
        company_id=scoped_company_id,
        project_id=project_id,
        original_filename=upload.filename,
        stored_filename=stored_name,
        content_type=upload.content_type or "application/octet-stream",
        size_bytes=len(contents),
        uploaded_by_user_id=current_user.id,
        uploaded_by_name=current_user.full_name,
        uploaded_by_role=current_user.role,
    )
    session.add(asset)
    session.commit()
    session.refresh(asset)
    return _to_read(asset)


@router.get("/{file_id}/download")
def download_file(file_id: int, session: Session = Depends(get_session), current_user: User = Depends(get_current_user)):
    asset = session.get(FileAsset, file_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Archivo no encontrado.")
    allowed_company_id = resolve_company_scope(current_user, asset.company_id)
    if allowed_company_id != asset.company_id:
        raise HTTPException(status_code=403, detail="No tienes acceso a este archivo.")
    path = settings.UPLOADS_DIR / asset.stored_filename
    if not path.exists():
        raise HTTPException(status_code=404, detail="El archivo ya no existe en el servidor.")
    return FileResponse(path, filename=asset.original_filename, media_type=asset.content_type)


@router.delete("/{file_id}")
def delete_file(file_id: int, session: Session = Depends(get_session), current_user: User = Depends(get_current_user)):
    asset = session.get(FileAsset, file_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Archivo no encontrado.")
    allowed_company_id = resolve_company_scope(current_user, asset.company_id)
    if allowed_company_id != asset.company_id:
        raise HTTPException(status_code=403, detail="No tienes acceso a este archivo.")
    path = settings.UPLOADS_DIR / asset.stored_filename
    if path.exists():
        path.unlink()
    session.delete(asset)
    session.commit()
    return {"ok": True}
