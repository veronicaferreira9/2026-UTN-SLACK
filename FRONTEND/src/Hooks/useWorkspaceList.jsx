import useRequest from './use.Request'
import { useEffect } from 'react'
import { getAllWorkspaces } from '../service/workspaceService'



function useWorkspaceList() {

    const { response, error, loading, sendRequest } = useRequest()

    useEffect(
        () => {
            sendRequest(
                () => getAllWorkspaces()
            )
        },
        []
    )

    function reloadWorkspaces() {
        sendRequest(
            () => getAllWorkspaces()
        )
    }

    console.log(response, error, loading)

    return {
        workspaces_response: response,
        workspaces_error: error,
        workspaces_loading: loading,
        reloadWorkspaces
    }
}

export default useWorkspaceList
