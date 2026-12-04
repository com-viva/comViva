import { useEffect, useRef } from 'react'
import './Modal.css'

interface Props {
  titulo: string
  mensagem: string
  textoConfirmar?: string
  onCancelar: () => void
  onConfirmar: () => void
}

export default function ModalConfirmacao({ titulo, mensagem, textoConfirmar = 'Confirmar cancelamento', onCancelar, onConfirmar }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    dialogo.current?.showModal()
    return () => { dialogo.current?.close() }
  }, [])

  return (
    <dialog
      ref={dialogo}
      className="modal-confirmacao"
      aria-labelledby="confirmacao-titulo"
      aria-describedby="confirmacao-mensagem"
      onCancel={onCancelar}
    >
      <h2 id="confirmacao-titulo">{titulo}</h2>
      <p id="confirmacao-mensagem">{mensagem}</p>
      <div className="modal-confirmacao-acoes">
        <button type="button" onClick={onCancelar} autoFocus>Voltar</button>
        <button type="button" className="modal-confirmacao-perigo" onClick={onConfirmar}>
          {textoConfirmar}
        </button>
      </div>
    </dialog>
  )
}
