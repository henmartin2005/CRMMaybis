"""
Crea datos de ejemplo para poder probar el CRM y el portal de cliente de inmediato.

Uso:
    cd backend
    python seed.py
"""
from datetime import datetime, timedelta, timezone
from sqlmodel import Session, select

from app.core.database import engine, init_db
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.models.company import Company, CompanyStatus
from app.models.contact import Contact
from app.models.project import Project, ProjectStage
from app.models.task import Task, TaskColumn
from app.models.invoice import Invoice, InvoiceStatus
from app.models.portal_customization import PortalCustomization
from app.models.message import MessageChannel, Message


def run():
    init_db()
    with Session(engine) as session:
        existing_admin = session.exec(select(User).where(User.email == "admin@maybisweb.com")).first()
        if existing_admin:
            print("Los datos de ejemplo ya existen. No se vuelve a sembrar.")
            return

        # --- Usuario staff (equipo interno de MaybiswebDesigns) ---
        admin = User(
            email="admin@maybisweb.com",
            hashed_password=hash_password("admin123"),
            full_name="Equipo MaybiswebDesigns",
            role=UserRole.staff,
        )
        session.add(admin)
        session.commit()
        session.refresh(admin)

        # --- Empresa cliente de ejemplo ---
        company = Company(name="Rocket Rides", status=CompanyStatus.active, logo_color="#2563EB")
        session.add(company)
        session.commit()
        session.refresh(company)

        # --- Usuario del portal para ese cliente ---
        client_user = User(
            email="cliente@rocketrides.com",
            hashed_password=hash_password("cliente123"),
            full_name="Jane Doe",
            role=UserRole.client,
            company_id=company.id,
        )
        session.add(client_user)
        session.commit()
        session.refresh(client_user)

        contact = Contact(
            company_id=company.id,
            first_name="Jane",
            last_name="Doe",
            email="cliente@rocketrides.com",
            phone="+1 305 555 0199",
            user_id=client_user.id,
        )
        session.add(contact)

        # --- Proyecto y estado visible en el portal ---
        project = Project(
            company_id=company.id,
            name="Rediseño de sitio web",
            description="Rediseño completo del sitio con nuevo sistema de reservas.",
            stage=ProjectStage.development,
            progress_percent=55,
            due_date=datetime.now(timezone.utc) + timedelta(days=21),
        )
        session.add(project)
        session.commit()
        session.refresh(project)

        # --- Tareas kanban ---
        tasks = [
            Task(project_id=project.id, company_id=company.id, title="Definir wireframes", column=TaskColumn.done, position=0),
            Task(project_id=project.id, company_id=company.id, title="Diseño UI en Figma", column=TaskColumn.done, position=1),
            Task(project_id=project.id, company_id=company.id, title="Maquetación home page", column=TaskColumn.in_progress, position=0),
            Task(project_id=project.id, company_id=company.id, title="Integrar sistema de reservas", column=TaskColumn.in_progress, position=1),
            Task(project_id=project.id, company_id=company.id, title="Pruebas en móvil", column=TaskColumn.todo, position=0),
            Task(project_id=project.id, company_id=company.id, title="Publicar en producción", column=TaskColumn.todo, position=1, visible_to_client=True),
        ]
        session.add_all(tasks)

        # --- Personalización del portal (Home) ---
        custom = PortalCustomization(
            company_id=company.id,
            welcome_title="Bienvenido, {{contact.firstName}}",
            welcome_body="Aquí puedes seguir el avance de tu proyecto con MaybiswebDesigns, subir archivos y escribirnos.",
            banner_color="#111318",
            background_color="#F7F8FA",
        )
        session.add(custom)

        # --- Canal de mensajes con un mensaje de bienvenida ---
        channel = MessageChannel(company_id=company.id)
        session.add(channel)
        session.commit()
        session.refresh(channel)

        welcome_msg = Message(
            channel_id=channel.id,
            sender_user_id=admin.id,
            sender_name=admin.full_name,
            sender_role="staff",
            body="¡Bienvenida al portal de MaybiswebDesigns! Cualquier duda, escríbenos por aquí.",
        )
        session.add(welcome_msg)

        # --- Factura de ejemplo ---
        invoice = Invoice(
            company_id=company.id,
            number="INV-0001",
            status=InvoiceStatus.sent,
            items=[
                {"description": "Diseño UI/UX", "qty": 1, "unit_price": 1200},
                {"description": "Desarrollo frontend", "qty": 1, "unit_price": 1800},
            ],
            memo="Primer pago del proyecto de rediseño.",
            due_date=datetime.now(timezone.utc) + timedelta(days=14),
        )
        session.add(invoice)

        session.commit()

        print("Datos de ejemplo creados con éxito.\n")
        print("Acceso STAFF (CRM interno):")
        print("  URL:      http://localhost:5173/login")
        print("  Email:    admin@maybisweb.com")
        print("  Password: admin123\n")
        print("Acceso PORTAL DE CLIENTE:")
        print("  URL:      http://localhost:5173/portal/login")
        print("  Email:    cliente@rocketrides.com")
        print("  Password: cliente123")


if __name__ == "__main__":
    run()
