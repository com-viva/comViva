export interface GerarDescricaoEventoRequest {
  nomeEvento: string
  nivelEvento: string
  categoriaId: number
  subcategoriaId: number | null
  dataHora: string
  endereco: string
}

type RespostaDescricaoIA = {
  descricao?: unknown
  descricaoGerada?: unknown
  texto?: unknown
}

export async function gerarDescricaoEvento(
  dados: GerarDescricaoEventoRequest,
  token: string
): Promise<string> {
  const resposta = await fetch('/api/eventos/gerar-descricao', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(dados)
  })

  if (!resposta.ok) {
    if (resposta.status === 401 || resposta.status === 403) {
      throw new Error('Sua sessão não permite gerar a descrição. Faça login novamente.')
    }
    if (resposta.status === 400) {
      throw new Error('Não foi possível gerar a descrição com os dados informados.')
    }
    throw new Error('O serviço de geração de descrição está indisponível.')
  }

  const conteudo: unknown = await resposta.json()
  if (!conteudo || typeof conteudo !== 'object' || Array.isArray(conteudo)) {
    throw new Error('A API de descrição retornou um formato inesperado.')
  }

  const objeto = conteudo as RespostaDescricaoIA
  const descricao = [objeto.descricao, objeto.descricaoGerada, objeto.texto]
    .find(valor => typeof valor === 'string' && valor.trim())

  if (typeof descricao !== 'string') {
    throw new Error(
      'O endpoint respondeu, mas ainda não retornou uma descrição gerada por IA. ' +
      'É necessário concluir a integração da geração no backend.'
    )
  }

  return descricao.trim()
}
