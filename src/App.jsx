import { useState } from 'react'
import CognifitComponent from './components/CognifitComponent'


function App() {
 


  return (
    <>
      <CognifitComponent
        containerId="cognifit-container"
        clientId={import.meta.env.VITE_CLIENT_ID} // Replace with your actual Client ID
      />
    </>
  )
}

export default App
