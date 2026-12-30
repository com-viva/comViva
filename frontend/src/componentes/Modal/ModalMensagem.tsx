
import { useEffect, useRef } from 'react'
import './Modal.css'

export type TipoModal = 'informacao' | 'atencao' | 'erro'

interface ModalMensagemProps {
    tipo: TipoModal
    titulo: string
    mensagem: string
    onFechar: () => void
}

const configuracoes = {
    informacao: {
        icone: '✓',
        classe: 'informacao'
    },
    atencao: {
        icone: '!',
        classe: 'atencao'
    },
    erro: {
        icone: '×',
        classe: 'erro'
    }
}

export default function ModalMensagem({
    tipo,
    titulo,
    mensagem,
    onFechar
}: ModalMensagemProps) {
    const botaoRef = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        const elementoAnterior = document.activeElement

        botaoRef.current?.focus()

        function aoPressionarTecla(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                onFechar()
            }

            if (event.key === 'Tab') {
                event.preventDefault()
                botaoRef.current?.focus()
            }
        }

        document.addEventListener('keydown', aoPressionarTecla)

        return () => {
            document.removeEventListener(
                'keydown',
                aoPressionarTecla
            )

            if (elementoAnterior instanceof HTMLElement) {
                elementoAnterior.focus()
            }
        }
    }, [onFechar])

    const configuracao = configuracoes[tipo]

    return (
        <div className="modal-overlay">
            <section
                className={`modal-mensagem modal-mensagem--${configuracao.classe}`}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="modal-titulo"
                aria-describedby="modal-descricao"
            >
                <div className="modal-icone" aria-hidden="true">
                    {configuracao.icone}
                </div>

                <h2 id="modal-titulo">{titulo}</h2>

                <p id="modal-descricao">{mensagem}</p>

                <button
                    ref={botaoRef}
                    type="button"
                    className="modal-botao"
                    onClick={onFechar}
                >
                    Entendi
                </button>
            </section>
        </div>
    )
}
