from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class GerarDescricaoRequest(BaseModel):
    nomeEvento: str
    nivelEvento: str
    categoria: str
    subcategoria: Optional[str] = None
    dataHora: datetime
    endereco: Optional[str] = None
    ultimasDescricoes: list[str] = Field(default_factory=list)


class GerarDescricaoResponse(BaseModel):
    descricao: str
