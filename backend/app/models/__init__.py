from app.db.base_class import Base
from app.models.user import User, Team
from app.models.crm import Lead, Contact, Deal, Task
from app.models.ai import AIPrompt, KnowledgeBase, AIUsageLog
from app.models.finance import Project, Invoice, Payment, Subscription
# We will import other models here as they are created to ensure Alembic discovers them
# We will import other models here as they are created to ensure Alembic discovers them
