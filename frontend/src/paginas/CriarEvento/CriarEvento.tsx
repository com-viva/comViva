import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  buscarCategorias,
  buscarSubcategorias,
  publicarEvento
} from '../../services/eventosWeb'
import type { Categoria, Subcategoria } from '../../services/eventosWeb'
import { useModal } from '../../componentes/Modal/ModalContext'
import { gerarDescricaoEvento } from '../../services/gerarDescricaoEvento'
import './CriarEvento.css'

interface CriarEventoProps {
  token: string
}

type Campo =
  | 'nome'
  | 'descricao'
  | 'categoriaId'
  | 'subcategoriaId'
  | 'dataHora'
  | 'endereco'
  | 'capacidadeMin'
  | 'capacidadeMax'
  | 'nivel'

type ErrosFormulario = Partial<Record<Campo, string>>

interface DadosFormulario {
  nome: string
  descricao: string
  categoriaId: string
  subcategoriaId: string
  dataHora: string
  endereco: string
  capacidadeMin: string
  capacidadeMax: string
  nivel: string
}

function obterContextoDescricao(dados: DadosFormulario): string {
  return JSON.stringify({
    nome: dados.nome.trim(),
    categoriaId: dados.categoriaId,
    subcategoriaId: dados.subcategoriaId,
    dataHora: dados.dataHora,
    endereco: dados.endereco.trim(),
    capacidadeMin: dados.capacidadeMin.trim(),
    capacidadeMax: dados.capacidadeMax.trim(),
    nivel: dados.nivel
  })
}

function validarFormulario(dados: DadosFormulario): ErrosFormulario {
  const erros: ErrosFormulario = {}

  if (!dados.nome.trim()) erros.nome = 'Informe o nome do evento.'
  if (!dados.descricao.trim()) erros.descricao = 'Informe a descrição do evento.'
  if (!dados.categoriaId) erros.categoriaId = 'Selecione uma categoria.'
  if (!dados.endereco.trim()) erros.endereco = 'Informe o local do evento.'
  if (!dados.nivel) erros.nivel = 'Selecione o nível da atividade.'

  if (!dados.dataHora) {
    erros.dataHora = 'Informe a data e o horário do evento.'
  } else {
    const data = new Date(dados.dataHora)
    if (!Number.isFinite(data.getTime()) || data <= new Date()) {
      erros.dataHora = 'A data do evento deve ser futura.'
    }
  }

  const minimo = Number(dados.capacidadeMin)
  const maximo = Number(dados.capacidadeMax)

  if (!dados.capacidadeMin.trim()) {
    erros.capacidadeMin = 'Informe a capacidade mínima.'
  } else if (!Number.isInteger(minimo) || minimo < 1) {
    erros.capacidadeMin = 'Informe um número inteiro maior que zero.'
  }

  if (!dados.capacidadeMax.trim()) {
    erros.capacidadeMax = 'Informe a capacidade máxima.'
  } else if (!Number.isInteger(maximo) || maximo < 1) {
    erros.capacidadeMax = 'Informe um número inteiro maior que zero.'
  } else if (!erros.capacidadeMin && minimo > maximo) {
    erros.capacidadeMax = 'A capacidade máxima deve ser maior ou igual à mínima.'
  }
  return erros
}

export default function CriarEvento({ token }: CriarEventoProps) {
  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [dataHora, setDataHora] = useState('')
  const [endereco, setEndereco] = useState('')
  const [nivel, setNivel] = useState('')
  const [capacidadeMin, setCapacidadeMin] = useState('')
  const [capacidadeMax, setCapacidadeMax] = useState('')
  const [categoriaId, setCategoriaId] = useState('')
  const [subcategoriaId, setSubcategoriaId] = useState('')

  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [subcategorias, setSubcategorias] = useState<Subcategoria[]>([])
  const [carregandoCategorias, setCarregandoCategorias] = useState(true)
  const [carregandoSubcategorias, setCarregandoSubcategorias] = useState(false)
  const [erroCategorias, setErroCategorias] = useState('')
  const [erroSubcategorias, setErroSubcategorias] = useState('')
  const [publicando, setPublicando] = useState(false)
  const [gerandoDescricao, setGerandoDescricao] = useState(false)
  const [descricaoSugerida, setDescricaoSugerida] = useState<string | null>(null)
  const [contextoSugestao, setContextoSugestao] = useState<string | null>(null)
  const [contextoDescricaoAceita, setContextoDescricaoAceita] = useState<string | null>(null)

  const [tocados, setTocados] = useState<Partial<Record<Campo, boolean>>>({})
  const [tentouEnviar, setTentouEnviar] = useState(false)
  const { exibirInformacao, exibirErro, exibirConfirmacao } = useModal()

  const dados: DadosFormulario = {
    nome, descricao, dataHora, endereco, nivel,
    capacidadeMin, capacidadeMax, categoriaId, subcategoriaId
  }
  const erros = validarFormulario(dados)
  const carregandoDados = carregandoCategorias || carregandoSubcategorias
  const formularioValido = Object.keys(erros).length === 0 && !erroCategorias && !erroSubcategorias
  const formularioValidoSemDescricao = Object.keys(erros).every(campo => campo === 'descricao')
    && !erroCategorias && !erroSubcategorias
  const podeGerarDescricao = formularioValidoSemDescricao && !gerandoDescricao && !publicando && !carregandoDados
  const podePublicar = formularioValido && !gerandoDescricao && !publicando && !carregandoDados
  const descricaoDesatualizada = contextoDescricaoAceita !== null
    && contextoDescricaoAceita !== obterContextoDescricao(dados)

  function marcarTocado(campo: Campo) {
    setTocados(anterior => ({ ...anterior, [campo]: true }))
  }

  function mensagemCampo(campo: Campo): string | undefined {
    return tentouEnviar || tocados[campo] ? erros[campo] : undefined
  }

  function acessibilidadeCampo(campo: Campo) {
    const invalido = Boolean(mensagemCampo(campo))
    return {
      'aria-invalid': invalido,
      'aria-describedby': invalido ? `erro-${campo}` : undefined
    }
  }

  function erroCampo(campo: Campo) {
    const mensagem = mensagemCampo(campo)
    return mensagem ? (
      <p className="criar-evento-erro-campo" id={`erro-${campo}`} role="alert">
        {mensagem}
      </p>
    ) : null
  }

  useEffect(() => {
    let ativo = true
    async function carregarCategorias() {
      setCarregandoCategorias(true)
      setErroCategorias('')
      try {
        const resposta = await buscarCategorias(token)
        if (ativo) setCategorias(resposta)
      } catch (error) {
        if (ativo) {
          console.error('Erro ao buscar categorias:', error)
          setErroCategorias('Não foi possível carregar as categorias.')
        }
      } finally {
        if (ativo) setCarregandoCategorias(false)
      }
    }
    void carregarCategorias()
    return () => { ativo = false }
  }, [token])

  useEffect(() => {
    let ativo = true
    setSubcategorias([])
    setErroSubcategorias('')
    if (!categoriaId) {
      setCarregandoSubcategorias(false)
      return () => { ativo = false }
    }

    async function carregarSubcategorias() {
      setCarregandoSubcategorias(true)
      try {
        const resposta = await buscarSubcategorias(Number(categoriaId), token)
        if (ativo) setSubcategorias(resposta)
      } catch (error) {
        if (ativo) {
          console.error('Erro ao buscar subcategorias:', error)
          setErroSubcategorias('Não foi possível carregar as subcategorias.')
        }
      } finally {
        if (ativo) setCarregandoSubcategorias(false)
      }
    }
    void carregarSubcategorias()
    return () => { ativo = false }
  }, [categoriaId, token])

  async function handleGerarDescricao() {
    if (!podeGerarDescricao) return
    const contextoGerado = obterContextoDescricao(dados)
    setGerandoDescricao(true)
    setDescricaoSugerida(null)
    setContextoSugestao(null)

    try {
      const sugestao = await gerarDescricaoEvento({
        nomeEvento: nome.trim(),
        nivelEvento: nivel,
        categoriaId: Number(categoriaId),
        subcategoriaId: subcategoriaId ? Number(subcategoriaId) : null,
        dataHora,
        endereco: endereco.trim()
      }, token)
      setDescricaoSugerida(sugestao)
      setContextoSugestao(contextoGerado)
    } catch (error) {
      exibirErro(error instanceof Error
        ? error.message
        : 'Não foi possível gerar a descrição.')
    } finally {
      setGerandoDescricao(false)
    }
  }

  function aceitarDescricaoSugerida() {
    if (!descricaoSugerida?.trim()) return
    setDescricao(descricaoSugerida.trim())
    setContextoDescricaoAceita(contextoSugestao)
    setContextoSugestao(null)
    setTocados(anterior => ({ ...anterior, descricao: true }))
    setDescricaoSugerida(null)
    document.getElementById('descricaoEvento')?.focus()
  }

  async function publicar() {
    if (publicando || gerandoDescricao) return
    if (Object.keys(validarFormulario(dados)).length > 0 || erroCategorias || erroSubcategorias) {
      return
    }

    setPublicando(true)
    try {
      await publicarEvento({
        nome: nome.trim(),
        descricao: descricao.trim(),
        dataHora,
        capacidadeMin: Number(capacidadeMin),
        capacidadeMax: Number(capacidadeMax),
        endereco: endereco.trim(),
        nivel,
        categoriaId: Number(categoriaId),
        subcategoriaId: subcategoriaId ? Number(subcategoriaId) : null
      }, token)

      setNome('')
      setDescricao('')
      setDataHora('')
      setEndereco('')
      setNivel('')
      setCapacidadeMin('')
      setCapacidadeMax('')
      setCategoriaId('')
      setSubcategoriaId('')
      setDescricaoSugerida(null)
      setContextoSugestao(null)
      setContextoDescricaoAceita(null)
      setTocados({})
      setTentouEnviar(false)

      exibirInformacao('Evento publicado com sucesso!', 'Evento criado')
    } catch (error) {
      exibirErro(error instanceof Error ? error.message : 'Não foi possível publicar o evento.')
    } finally {
      setPublicando(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (publicando || gerandoDescricao) return

    setTentouEnviar(true)
    const errosAtuais = validarFormulario(dados)
    if (Object.keys(errosAtuais).length > 0 || erroCategorias || erroSubcategorias) {
      const primeiroCampo = (Object.keys(errosAtuais)[0] ?? 'categoriaId') as Campo
      document.getElementById(primeiroCampo === 'nome' ? 'nomeEvento' :
        primeiroCampo === 'descricao' ? 'descricaoEvento' : primeiroCampo)?.focus()
      return
    }

    if (descricaoDesatualizada) {
      exibirConfirmacao(
        'Os dados do evento foram alterados depois da geração da descrição com IA. ' +
        'A descrição aceita pode não corresponder mais às informações atuais. ' +
        'Revise o texto antes de publicar. Deseja publicar mesmo assim?',
        () => { void publicar() },
        'Descrição possivelmente desatualizada',
        'Publicar mesmo assim'
      )
      return
    }

    void publicar()
  }

  return (
    <main className="criar-evento-page">
      <header className="criar-evento-header">
        <span className="criar-evento-destaque">COMPARTILHE EXPERIÊNCIAS</span>
        <h1>Criar evento</h1>
        <p>Organize uma atividade e conecte pessoas por meio de novas experiências.</p>
      </header>

      <form className="criar-evento-form" onSubmit={handleSubmit} noValidate>
        <section className="criar-evento-card">
          <h2>Informações do evento</h2>

          <div className="criar-evento-campo">
            <label htmlFor="nomeEvento">Nome do evento</label>
            <input id="nomeEvento" type="text" value={nome}
              onChange={e => setNome(e.target.value)} onBlur={() => marcarTocado('nome')}
              placeholder="Ex.: Oficina de pintura" required {...acessibilidadeCampo('nome')} />
            {erroCampo('nome')}
          </div>

          <div className="criar-evento-campo">
            <label htmlFor="descricaoEvento">Descrição</label>
            <textarea id="descricaoEvento" rows={5} value={descricao}
              onChange={e => setDescricao(e.target.value)} onBlur={() => marcarTocado('descricao')}
              placeholder="Conte um pouco sobre a atividade..." required {...acessibilidadeCampo('descricao')} />
            {erroCampo('descricao')}
            <p className="criar-evento-ajuda">
              Você pode escrever sua própria descrição ou solicitar uma sugestão de IA.
              O texto da IA só será utilizado depois que você revisar e aceitar.
            </p>
          </div>

          <div className="criar-evento-ia">
            <button
              type="button"
              className="criar-evento-botao-ia"
              onClick={handleGerarDescricao}
              disabled={!podeGerarDescricao}
            >
              {gerandoDescricao ? 'Gerando sugestão...' : 'Gerar descrição com IA'}
            </button>
            <p className="criar-evento-ajuda">
              Preencha os campos obrigatórios, exceto a descrição, antes de gerar.
            </p>
            {descricaoSugerida !== null && (
              <div className="criar-evento-sugestao">
                <label htmlFor="descricaoSugerida">Sugestão da IA — revise antes de usar</label>
                <textarea
                  id="descricaoSugerida"
                  rows={5}
                  value={descricaoSugerida}
                  onChange={e => setDescricaoSugerida(e.target.value)}
                />
                <div className="criar-evento-sugestao-acoes">
                  <button
                    type="button"
                    onClick={aceitarDescricaoSugerida}
                    disabled={!descricaoSugerida.trim()}
                  >
                    Usar descrição revisada
                  </button>
                  <button
                    type="button"
                    className="criar-evento-botao-secundario"
                    onClick={() => { setDescricaoSugerida(null); setContextoSugestao(null) }}
                  >
                    Descartar sugestão
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="criar-evento-grid">
            <div className="criar-evento-campo">
              <label htmlFor="categoriaId">Categoria</label>
              <select id="categoriaId" value={categoriaId}
                onChange={e => { setCategoriaId(e.target.value); setSubcategoriaId('') }}
                onBlur={() => marcarTocado('categoriaId')}
                disabled={carregandoCategorias} required {...acessibilidadeCampo('categoriaId')}>
                <option value="">{carregandoCategorias ? 'Carregando categorias...' : 'Selecione uma categoria'}</option>
                {categorias.map(categoria => (
                  <option key={categoria.id} value={categoria.id}>{categoria.nome}</option>
                ))}
              </select>
              {erroCampo('categoriaId')}
              {erroCategorias && <p className="criar-evento-erro-campo" role="alert">{erroCategorias}</p>}
            </div>

            <div className="criar-evento-campo">
              <label htmlFor="subcategoriaId">Subcategoria (opcional)</label>
              <select id="subcategoriaId" value={subcategoriaId}
                onChange={e => setSubcategoriaId(e.target.value)}
                disabled={!categoriaId || carregandoSubcategorias}>
                <option value="">{carregandoSubcategorias ? 'Carregando subcategorias...' : 'Sem subcategoria'}</option>
                {subcategorias.map(subcategoria => (
                  <option key={subcategoria.id} value={subcategoria.id}>{subcategoria.nome}</option>
                ))}
              </select>
              {erroSubcategorias && <p className="criar-evento-erro-campo" role="alert">{erroSubcategorias}</p>}
            </div>
          </div>
        </section>

        <section className="criar-evento-card">
          <h2>Data e local</h2>
          <div className="criar-evento-campo">
            <label htmlFor="dataHora">Data e horário</label>
            <input id="dataHora" type="datetime-local" value={dataHora}
              onChange={e => setDataHora(e.target.value)} onBlur={() => marcarTocado('dataHora')}
              required {...acessibilidadeCampo('dataHora')} />
            {erroCampo('dataHora')}
          </div>
          <div className="criar-evento-campo">
            <label htmlFor="endereco">Local do evento</label>
            <input id="endereco" type="text" value={endereco}
              onChange={e => setEndereco(e.target.value)} onBlur={() => marcarTocado('endereco')}
              placeholder="Informe o endereço da atividade" required {...acessibilidadeCampo('endereco')} />
            {erroCampo('endereco')}
          </div>
        </section>

        <section className="criar-evento-card">
          <h2>Participantes</h2>
          <div className="criar-evento-grid">
            <div className="criar-evento-campo">
              <label htmlFor="capacidadeMin">Mínimo de participantes</label>
              <input id="capacidadeMin" type="number" min="1" step="1" value={capacidadeMin}
                onChange={e => setCapacidadeMin(e.target.value)} onBlur={() => marcarTocado('capacidadeMin')}
                required {...acessibilidadeCampo('capacidadeMin')} />
              {erroCampo('capacidadeMin')}
            </div>
            <div className="criar-evento-campo">
              <label htmlFor="capacidadeMax">Máximo de participantes</label>
              <input id="capacidadeMax" type="number" min="1" step="1" value={capacidadeMax}
                onChange={e => setCapacidadeMax(e.target.value)} onBlur={() => marcarTocado('capacidadeMax')}
                required {...acessibilidadeCampo('capacidadeMax')} />
              {erroCampo('capacidadeMax')}
            </div>
          </div>
          <div className="criar-evento-campo">
            <label htmlFor="nivel">Nível da atividade</label>
            <select id="nivel" value={nivel} onChange={e => setNivel(e.target.value)}
              onBlur={() => marcarTocado('nivel')} required {...acessibilidadeCampo('nivel')}>
              <option value="">Selecione o nível</option>
              <option value="INICIANTE">Iniciante</option>
              <option value="INTERMEDIARIO">Intermediário</option>
              <option value="AVANCADO">Avançado</option>
            </select>
            {erroCampo('nivel')}
          </div>
        </section>

        <div className="criar-evento-acoes">
          <p>Revise as informações antes de publicar o evento.</p>
          <button type="submit" disabled={!podePublicar}>
            {publicando ? 'Publicando...' : 'Publicar evento'}
          </button>
        </div>
      </form>
    </main>
  )
}
