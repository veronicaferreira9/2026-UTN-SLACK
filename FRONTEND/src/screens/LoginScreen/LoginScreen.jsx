
import React, { useEffect } from 'react'
import { useNavigate } from 'react-router'
import useForm from '../../Hooks/useForm'
import { login } from '../../service/authService'
import useRequest from '../../Hooks/use.Request'

function LoginScreen(){

    const {loading, response, error, sendRequest} = useRequest()
    const initial_state = {email: '', password: ''}
    const {formState, handleChangeInput} = useForm(initial_state)

    const navigate = useNavigate()

    async function handleSubmit(event){
        event.preventDefault()
        sendRequest(
            () => login(formState.email, formState.password)
        )
        console.log('Usuario intenta iniciar sesion', formState)
    }

    console.log('[Estado de la consulta de login]:', {loading, response, error})

    useEffect(
        () => {
            if(response && response.data){
                localStorage.setItem('auth_token', response.data.auth_token)
                navigate('/')
            }
        },
        [response]
    )

    return (
        <div>
            <h1>Inciar sesion</h1>
            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="email">Email:</label>
                    <input
                        name='email'
                        id='email'
                        type='email'
                        value={formState.email}
                        onChange={handleChangeInput}
                    />
                </div>

                <div>
                    <label htmlFor="password">Password:</label>
                    <input
                        name='password'
                        id='password'
                        type='password'
                        value={formState.password}
                        onChange={handleChangeInput}
                    />
                </div>

                {
                    error
                    &&
                    !loading
                    &&
                    <span style={{color: 'red'}}>{error}</span>
                }

                {
                    loading
                    ? <button type='submit' disabled={true}>Cargando...</button>
                    : <button type='submit'>Iniciar sesion</button>
                }

                {
                    response && !loading &&
                    <span style={{color: 'greenyellow'}}>Inicio de sesion exitoso</span>
                }
            </form>
        </div>
    )
}

export default LoginScreen


