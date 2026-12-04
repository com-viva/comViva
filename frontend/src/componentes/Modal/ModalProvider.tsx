import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import ModalMensagem from './ModalMensagem'
import ModalConfirmacao from './ModalConfirmacao'
import type { TipoModal } from './ModalMensagem'
import { ModalContext } from './ModalContext'

interface ModalProviderProps {
    children: ReactNode
}

interface DadosModal {
    tipo: TipoModal
    titulo: string
    mensagem: string
    aoConfirmar?: () => void
    textoConfirmar?: string
}

export default function ModalProvider({
    children
}: ModalProviderProps) {
    const [modal, setModal] = useState<DadosModal | null>(null)

    const fecharModal = useCallback(() => {
        setModal(null)
    }, [])

    const exibirInformacao = useCallback((
        mensagem: string,
        titulo = 'Informação'
    ) => {
        setModal({
            tipo: 'informacao',
            titulo,
            mensagem
        })
    }, [])

    const exibirAtencao = useCallback((
        mensagem: string,
        titulo = 'Atenção'
    ) => {
        setModal({
            tipo: 'atencao',
            titulo,
            mensagem
        })
    }, [])

    const exibirErro = useCallback((
        mensagem: string,
        titulo = 'Erro'
    ) => {
        setModal({tipo: 'erro', titulo, mensagem})
    }, [])

    const exibirConfirmacao = useCallback((
        mensagem: string,
        aoConfirmar: () => void,
        titulo = 'Confirmar cancelamento',
        textoConfirmar = 'Confirmar cancelamento'
    ) => {
        setModal({ tipo: 'atencao', titulo, mensagem, aoConfirmar, textoConfirmar })
    }, [])

    const contexto = useMemo(() => ({exibirInformacao, exibirAtencao, exibirErro, exibirConfirmacao, fecharModal}),
     [exibirInformacao, exibirAtencao, exibirErro, exibirConfirmacao, fecharModal])

    return (
        <ModalContext.Provider value={contexto}>
            {children}

            {modal && (modal.aoConfirmar ? (
                <ModalConfirmacao
                    titulo={modal.titulo}
                    mensagem={modal.mensagem}
                    textoConfirmar={modal.textoConfirmar}
                    onCancelar={fecharModal}
                    onConfirmar={() => {
                        const acao = modal.aoConfirmar
                        fecharModal()
                        acao?.()
                    }}
                />
            ) : (
                <ModalMensagem
                    tipo={modal.tipo}
                    titulo={modal.titulo}
                    mensagem={modal.mensagem}
                    onFechar={fecharModal}
                />
            ))}
        </ModalContext.Provider>
    )
}
