import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'

import {
    buscarMeuPerfil,
    atualizarMeuPerfil
} from '../../services/usuariosWeb'

import type {
    UsuarioWeb,
    AtualizarUsuarioRequest
} from '../../services/usuariosWeb'

import { useModal } from '../../componentes/Modal/ModalContext'
import './Perfil.css'

interface PerfilProps {
    token: string
}

export default function Perfil({ token }: PerfilProps) {
    const { exibirInformacao, exibirErro } = useModal()

    const [usuario, setUsuario] = useState<UsuarioWeb | null>(null)
    const [nome, setNome] = useState('')
    const [telefone, setTelefone] = useState('')
    const [email, setEmail] = useState('')

    const [editando, setEditando] = useState(false)
    const [carregando, setCarregando] = useState(true)
    const [salvando, setSalvando] = useState(false)
    const [erroCarregamento, setErroCarregamento] = useState('')
    const [tentouSalvar, setTentouSalvar] = useState(false)
    const [atualizacao, setAtualizacao] = useState(0)

    useEffect(() => {
        let ativo = true

        async function carregarPerfil() {
            setCarregando(true)
            setErroCarregamento('')

            try {
                const dados = await buscarMeuPerfil(token)

                if (!ativo) return

                setUsuario(dados)
                setNome(dados.nome ?? '')
                setTelefone(dados.telefone ?? '')
                setEmail(dados.email ?? '')
            } catch (error) {
                if (!ativo) return

                setErroCarregamento(
                    error instanceof Error
                        ? error.message
                        : 'Não foi possível carregar seu perfil.'
                )
            } finally {
                if (ativo) {
                    setCarregando(false)
                }
            }
        }

        void carregarPerfil()

        return () => {
            ativo = false
        }
    }, [token, atualizacao])

    const nomeValido = nome.trim().length > 0
    const telefoneValido = telefone.trim().length > 0
    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        email.trim()
    )

    function cancelarEdicao() {
        if (!usuario) return

        setNome(usuario.nome)
        setTelefone(usuario.telefone)
        setEmail(usuario.email)
        setTentouSalvar(false)
        setEditando(false)
    }

    async function salvarAlteracoes(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault()
        setTentouSalvar(true)

        if (!usuario) return

        if (!nomeValido || !telefoneValido || !emailValido) {
            return
        }

        const dados: AtualizarUsuarioRequest = {
            nome: nome.trim(),
            telefone: telefone.trim(),
            email: email.trim(),
            foto: usuario.foto
        }

        setSalvando(true)

        try {
            await atualizarMeuPerfil(token, dados)

            const usuarioAtualizado = await buscarMeuPerfil(token)

            setUsuario(usuarioAtualizado)
            setNome(usuarioAtualizado.nome)
            setTelefone(usuarioAtualizado.telefone)
            setEmail(usuarioAtualizado.email)

            setEditando(false)
            setTentouSalvar(false)

            exibirInformacao(
                'Suas informações foram atualizadas com sucesso.',
                'Perfil atualizado'
            )
        } catch (error) {
            exibirErro(
                error instanceof Error
                    ? error.message
                    : 'Não foi possível atualizar seu perfil.'
            )
        } finally {
            setSalvando(false)
        }
    }

    if (carregando) {
        return (
            <main className="perfil-pagina">
                <p className="perfil-mensagem" role="status">
                    Carregando seu perfil...
                </p>
            </main>
        )
    }

    if (erroCarregamento || !usuario) {
        return (
            <main className="perfil-pagina">
                <div className="perfil-erro-carregamento" role="alert">
                    <h1>Não foi possível carregar seu perfil</h1>

                    <p>
                        {erroCarregamento ||
                            'Ocorreu um erro ao consultar os dados.'}
                    </p>

                    <button
                        type="button"
                        onClick={() =>
                            setAtualizacao(valor => valor + 1)
                        }
                    >
                        Tentar novamente
                    </button>
                </div>
            </main>
        )
    }

    const inicial = usuario.nome.trim().charAt(0).toUpperCase()

    return (
        <main className="perfil-pagina">
            <header className="perfil-cabecalho">
                <span className="perfil-subtitulo">
                    SUA CONTA COMVIVA
                </span>

                <h1>Meu perfil</h1>

                <p>
                    Consulte e mantenha suas informações pessoais
                    atualizadas.
                </p>
            </header>

            <section className="perfil-card">
                <div className="perfil-identificacao">
                    <div className="perfil-avatar">
                        {usuario.foto ? (
                            <img
                                src={usuario.foto}
                                alt="Foto de perfil"
                            />
                        ) : (
                            <span aria-label="Avatar sem foto">
                                {inicial || '?'}
                            </span>
                        )}
                    </div>

                    <div className="perfil-identificacao-dados">
                        <h2>{usuario.nome}</h2>
                        <p>{usuario.email}</p>
                    </div>
                </div>

                <div className="perfil-divisor" />

                <form onSubmit={salvarAlteracoes} noValidate>
                    <div className="perfil-campos">
                        <div className="perfil-campo">
                            <label htmlFor="perfil-nome">
                                Nome completo
                            </label>

                            <input
                                id="perfil-nome"
                                type="text"
                                value={nome}
                                onChange={evento =>
                                    setNome(evento.target.value)
                                }
                                readOnly={!editando}
                                maxLength={150}
                                autoComplete="name"
                                aria-invalid={
                                    tentouSalvar && !nomeValido
                                }
                            />

                            {tentouSalvar && !nomeValido && (
                                <span className="perfil-erro">
                                    Informe seu nome completo.
                                </span>
                            )}
                        </div>

                        <div className="perfil-campo">
                            <label htmlFor="perfil-telefone">
                                Telefone
                            </label>

                            <input
                                id="perfil-telefone"
                                type="tel"
                                value={telefone}
                                onChange={evento =>
                                    setTelefone(evento.target.value)
                                }
                                readOnly={!editando}
                                autoComplete="tel"
                                aria-invalid={
                                    tentouSalvar && !telefoneValido
                                }
                            />

                            {tentouSalvar && !telefoneValido && (
                                <span className="perfil-erro">
                                    Informe seu telefone.
                                </span>
                            )}
                        </div>

                        <div className="perfil-campo perfil-campo-email">
                            <label htmlFor="perfil-email">
                                E-mail
                            </label>

                            <input
                                id="perfil-email"
                                type="email"
                                value={email}
                                onChange={evento =>
                                    setEmail(evento.target.value)
                                }
                                readOnly={!editando}
                                autoComplete="email"
                                aria-invalid={
                                    tentouSalvar && !emailValido
                                }
                            />

                            {tentouSalvar && !emailValido && (
                                <span className="perfil-erro">
                                    Informe um e-mail válido.
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="perfil-acoes">
                        {editando ? (
                            <>
                                <button
                                    type="button"
                                    className="perfil-botao-secundario"
                                    onClick={cancelarEdicao}
                                    disabled={salvando}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="perfil-botao-principal"
                                    disabled={salvando}
                                >
                                    {salvando
                                        ? 'Salvando...'
                                        : 'Salvar alterações'}
                                </button>
                            </>
                        ) : (
                            <button
                                type="button"
                                className="perfil-botao-principal"
                                onClick={() => setEditando(true)}
                            >
                                Editar perfil
                            </button>
                        )}
                    </div>
                </form>
            </section>
        </main>
    )
}
