import { useEffect, useState } from 'react'
import {
  buscarMeusEventos
} from '../../services/eventosWeb'
import type {
  MeuEvento
} from '../../services/eventosWeb'
import { cancelarEvento } from '../../services/eventosWeb'
import { useModal } from '../../componentes/Modal/ModalContext'
import EditarEvento from './EditarEvento'
import './GerenciarEventos.css'

interface GerenciarEventosProps {
  token: string
  onAbrirEvento: (id: number) => void
  onCriarEvento: () => void
}

function formatarData(data: string): string {
  return new Date(data).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  })
}

function formatarHora(data: string): string {
  return new Date(data).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

function formatarStatus(status: string): string {
  const statusFormatados: Record<string, string> = {
    AGENDADO: 'Agendado',
    EM_ANDAMENTO: 'Em andamento',
    CONCLUIDO: 'Concluído',
    CANCELADO: 'Cancelado'
  }

  return statusFormatados[status] ?? status
}

export default function GerenciarEventos({
  token,
  onAbrirEvento,
  onCriarEvento
}: GerenciarEventosProps) {
  const [eventos, setEventos] = useState<MeuEvento[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [filtro, setFiltro] = useState('TODOS')
  const [atualizacao, setAtualizacao] = useState(0)
  const [eventoEmEdicao, setEventoEmEdicao] = useState<MeuEvento | null>(null)
  const [cancelandoId, setCancelandoId] = useState<number | null>(null)
  const { exibirConfirmacao, exibirInformacao, exibirErro } = useModal()

  function confirmarCancelamento(evento: MeuEvento) {
    exibirConfirmacao(
      `Deseja realmente cancelar o evento \"${evento.nome}\"? As inscrições associadas também serão canceladas.`,
      async () => {
        setCancelandoId(evento.id)
        try {
          await cancelarEvento(evento.id, token)
          setAtualizacao(valor => valor + 1)
          exibirInformacao('Evento cancelado com sucesso.', 'Evento cancelado')
        } catch (e) {
          exibirErro(e instanceof Error ? e.message : 'Não foi possível cancelar o evento.')
        } finally {
          setCancelandoId(null)
        }
      }
    )
  }

  useEffect(() => {
    let ativo = true

    async function carregarEventos() {
      setCarregando(true)
      setErro('')

      try {
        const dados = await buscarMeusEventos(token)

        if (ativo) {
          setEventos(dados)
        }
      } catch (error) {
        if (ativo) {
          setErro(
            error instanceof Error
              ? error.message
              : 'Não foi possível carregar seus eventos.'
          )
        }
      } finally {
        if (ativo) {
          setCarregando(false)
        }
      }
    }

    void carregarEventos()

    return () => {
      ativo = false
    }
  }, [token, atualizacao])

  const eventosFiltrados = eventos.filter(evento =>
    filtro === 'TODOS' || evento.status === filtro
  )

  if (eventoEmEdicao) {
    return (
      <main className="gerenciar-eventos-page">
        <EditarEvento
          key={eventoEmEdicao.id}
          token={token}
          evento={eventoEmEdicao}
          onVoltar={() => setEventoEmEdicao(null)}
          onSalvo={() => {
            setEventoEmEdicao(null)
            setAtualizacao(valor => valor + 1)
          }}
        />
      </main>
    )
  }

  return (
    <main className="gerenciar-eventos-page">
      <header className="gerenciar-eventos-header">
        <div>
          <span className="gerenciar-eventos-destaque">
            ORGANIZE SUAS EXPERIÊNCIAS
          </span>

          <h1>Gerenciar eventos</h1>

          <p>
            Acompanhe as atividades que você organizou
            e consulte suas informações.
          </p>
        </div>

        <button
          type="button"
          className="gerenciar-eventos-botao-criar"
          onClick={onCriarEvento}
        >
          + Criar evento
        </button>
      </header>

      <section className="gerenciar-eventos-conteudo">
        <div className="gerenciar-eventos-filtros">
          <label htmlFor="filtroStatus">
            Filtrar por status
          </label>

          <select
            id="filtroStatus"
            value={filtro}
            onChange={e => setFiltro(e.target.value)}
          >
            <option value="TODOS">Todos os eventos</option>
            <option value="AGENDADO">Agendados</option>
            <option value="EM_ANDAMENTO">Em andamento</option>
            <option value="CONCLUIDO">Concluídos</option>
            <option value="CANCELADO">Cancelados</option>
          </select>
        </div>

        {carregando && (
          <p className="gerenciar-eventos-mensagem" role="status">
            Carregando seus eventos...
          </p>
        )}

        {!carregando && erro && (
          <div className="gerenciar-eventos-vazio" role="alert">
            <h2>Não foi possível carregar os eventos</h2>
            <p>{erro}</p>

            <button
              type="button"
              onClick={() =>
                setAtualizacao(valor => valor + 1)
              }
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!carregando && !erro && eventos.length === 0 && (
          <div className="gerenciar-eventos-vazio">
            <h2>Você ainda não criou eventos</h2>

            <p>
              Que tal começar organizando sua primeira
              atividade no ComViva?
            </p>

            <button
              type="button"
              onClick={onCriarEvento}
            >
              Criar meu primeiro evento
            </button>
          </div>
        )}

        {!carregando &&
          !erro &&
          eventos.length > 0 &&
          eventosFiltrados.length === 0 && (
            <div className="gerenciar-eventos-vazio">
              <h2>Nenhum evento encontrado</h2>
              <p>
                Não há eventos com o status selecionado.
              </p>
            </div>
          )}

        {!carregando &&
          !erro &&
          eventosFiltrados.length > 0 && (
            <div className="gerenciar-eventos-grid">
              {eventosFiltrados.map(evento => (
                <article
                  key={evento.id}
                  className="gerenciar-eventos-card"
                >
                  <div className="gerenciar-eventos-card-topo">
                    <span
                      className={
                        `gerenciar-eventos-status status-${evento.status.toLowerCase()}`
                      }
                    >
                      {formatarStatus(evento.status)}
                    </span>

                    <span className="gerenciar-eventos-categoria">
                      {evento.categoria}
                    </span>
                  </div>

                  <h2>{evento.nome}</h2>

                  <p className="gerenciar-eventos-descricao">
                    {evento.descricao}
                  </p>

                  <div className="gerenciar-eventos-dados">
                    <p>
                      <strong>Data:</strong>{' '}
                      {formatarData(evento.dataHora)}
                    </p>

                    <p>
                      <strong>Horário:</strong>{' '}
                      {formatarHora(evento.dataHora)}
                    </p>

                    <p>
                      <strong>Local:</strong>{' '}
                      {evento.endereco}
                    </p>

                    <p>
                      <strong>Capacidade:</strong>{' '}
                      {evento.capacidadeMin} a{' '}
                      {evento.capacidadeMax} participantes
                    </p>
                  </div>

                  <div className="gerenciar-eventos-card-acoes">
                    <button
                      type="button"
                      onClick={() => onAbrirEvento(evento.id)}
                    >
                      Ver detalhes
                    </button>
                    {evento.status === 'AGENDADO' && (
                      <>
                        <button type="button" onClick={() => setEventoEmEdicao(evento)}>
                          Editar evento
                        </button>
                        <button
                          type="button"
                          className="gerenciar-eventos-botao-cancelar"
                          disabled={cancelandoId === evento.id}
                          onClick={() => confirmarCancelamento(evento)}
                        >
                          {cancelandoId === evento.id ? 'Cancelando...' : 'Cancelar evento'}
                        </button>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
      </section>
    </main>
  )
}
