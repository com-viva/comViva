export interface UsuarioWeb {
  id: number
  nome: string
  telefone: string
  email: string
  foto: string | null
  ativo: boolean
}

export interface AtualizarUsuarioRequest {
  nome: string
  telefone: string
  email: string
  foto: string | null
}

async function verificarResposta(
  resposta: Response
): Promise<void> {
  if (resposta.ok) {
    return
  }

  if (resposta.status === 401) {
    throw new Error(
      'Sua sessão expirou. Faça login novamente.'
    )
  }

  if (resposta.status === 403) {
    throw new Error(
      'Você não possui permissão para realizar esta operação.'
    )
  }

  const tipo = resposta.headers.get('content-type') ?? ''

  if (tipo.includes('application/json')) {
    const dados: unknown = await resposta.json()

    if (
      typeof dados === 'object' &&
      dados !== null &&
      'message' in dados &&
      typeof dados.message === 'string'
    ) {
      throw new Error(dados.message)
    }
  }

  throw new Error(
    'Não foi possível realizar a operação solicitada.'
  )
}

export async function buscarMeuPerfil(
  token: string
): Promise<UsuarioWeb> {
  const resposta = await fetch('/api/usuarios/me', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  await verificarResposta(resposta)

  return resposta.json() as Promise<UsuarioWeb>
}

export async function atualizarMeuPerfil(
  token: string,
  usuario: AtualizarUsuarioRequest
): Promise<void> {
  const resposta = await fetch('/api/usuarios/me', {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(usuario)
  })

  await verificarResposta(resposta)
}
