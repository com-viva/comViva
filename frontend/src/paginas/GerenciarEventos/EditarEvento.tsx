import { useState } from 'react'
import type { FormEvent } from 'react'
import type { MeuEvento, AtualizarEventoRequest } from '../../services/eventosWeb'
import { atualizarEvento } from '../../services/eventosWeb'
import { useModal } from '../../componentes/Modal/ModalContext'

interface Props {
  token: string
  evento: MeuEvento
  onVoltar: () => void
  onSalvo: () => void
}

function paraDatetimeLocal(valor: string): string {
  return valor.slice(0, 16)
}

export default function EditarEvento({ token, evento, onVoltar, onSalvo }: Props) {
  const [nome, setNome] = useState(evento.nome)
  const [descricao, setDescricao] = useState(evento.descricao ?? '')
  const [endereco, setEndereco] = useState(evento.endereco)
  const [dataHora, setDataHora] = useState(paraDatetimeLocal(evento.dataHora))
  const [nivel, setNivel] = useState(evento.nivel)
  const [capacidadeMin, setCapacidadeMin] = useState(String(evento.capacidadeMin ?? ''))
  const [capacidadeMax, setCapacidadeMax] = useState(String(evento.capacidadeMax))
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const { exibirInformacao, exibirErro } = useModal()

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErro('')
    const min = Number(capacidadeMin)
    const max = Number(capacidadeMax)
    if (!nome.trim() || !descricao.trim() || !endereco.trim() || !dataHora || !nivel) {
      setErro('Preencha todos os campos obrigatórios.')
      return
    }
    if (new Date(dataHora) <= new Date()) {
      setErro('A data do evento deve ser futura.')
      return
    }
    if (!Number.isInteger(min) || min < 1 || !Number.isInteger(max) || max < min) {
      setErro('Informe capacidades válidas: mínimo maior que zero e máximo maior ou igual ao mínimo.')
      return
    }

    const dados: AtualizarEventoRequest = {
      nome: nome.trim(), descricao: descricao.trim(), endereco: endereco.trim(),
      dataHora, nivel, capacidadeMin: min, capacidadeMax: max
    }
    setSalvando(true)
    try {
      await atualizarEvento(evento.id, dados, token)
      onSalvo()
      exibirInformacao('Evento atualizado com sucesso.', 'Alterações salvas')
    } catch (e) {
      exibirErro(e instanceof Error ? e.message : 'Não foi possível atualizar o evento.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <section className="gerenciar-eventos-edicao">
      <h2>Editar evento</h2>
      <p>Altere os dados do evento. Categoria e subcategoria permanecem inalteradas nesta etapa.</p>
      <form onSubmit={salvar} className="gerenciar-eventos-formulario">
        <label>Nome do evento
          <input required value={nome} onChange={e => setNome(e.target.value)} />
        </label>
        <label>Descrição
          <textarea required rows={5} value={descricao} onChange={e => setDescricao(e.target.value)} />
        </label>
        <label>Local
          <input required value={endereco} onChange={e => setEndereco(e.target.value)} />
        </label>
        <label>Data e horário
          <input required type="datetime-local" value={dataHora} onChange={e => setDataHora(e.target.value)} />
        </label>
        <label>Nível
          <select required value={nivel} onChange={e => setNivel(e.target.value)}>
            <option value="INICIANTE">Iniciante</option>
            <option value="INTERMEDIARIO">Intermediário</option>
            <option value="AVANCADO">Avançado</option>
          </select>
        </label>
        <label>Capacidade mínima
          <input required type="number" min="1" step="1" value={capacidadeMin} onChange={e => setCapacidadeMin(e.target.value)} />
        </label>
        <label>Capacidade máxima
          <input required type="number" min="1" step="1" value={capacidadeMax} onChange={e => setCapacidadeMax(e.target.value)} />
        </label>
        {erro && <p className="gerenciar-eventos-erro" role="alert">{erro}</p>}
        <div className="gerenciar-eventos-form-acoes">
          <button type="button" disabled={salvando} onClick={onVoltar}>Voltar</button>
          <button type="submit" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar alterações'}</button>
        </div>
      </form>
    </section>
  )
}
