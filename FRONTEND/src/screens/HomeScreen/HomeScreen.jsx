import React, {useEffect, useState} from 'react'
import useRequest from '../../Hooks/use.Request'
import { getAllWorkspaces } from '../../service/workspaceservice'
import { Link } from 'react-router'
import WorkspaceList from '../../Components/WorkspaceList/WorkspaceList'
function   HomeScreen() {


return (
    
  
<div>
<h1>Bienvenido a Slack!</h1>
<div>
 <h2>Mis espacios de trabajo:</h2>
  <WorkspaceList/>
</div>

</div>
  )
}

export default HomeScreen