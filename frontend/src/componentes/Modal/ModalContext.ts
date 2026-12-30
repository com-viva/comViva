import { createContext, useContext } from 'react'

export interface ModalContextType {
  exibirInformacao: (mensagem: string, titulo?: string) => void
  exibirAtencao: (mensagem: string, titulo?: string) => void
  exibirErro: (mensagem: string, titulo?: string) => void
  exibirConfirmacao: (mensagem: string, aoConfirmar: () => void, titulo?: string, textoConfirmar?: string) => void
  fecharModal: () => void
}

export const ModalContext = createContext<
  ModalContextType | undefined
>(undefined)

export function useModal(): ModalContextType {
  const contexto = useContext(ModalContext)

  if (!contexto) {
    throw new Error(
      'useModal deve ser utilizado dentro de ModalProvider'
    )
  }

  return contexto
}
