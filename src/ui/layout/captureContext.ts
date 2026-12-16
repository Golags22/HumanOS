import { createContext, useContext } from 'react'

/** Lets any screen open the capture sheet that lives in the app shell. UI wiring only. */
export const CaptureContext = createContext<{ open: () => void }>({ open: () => {} })
export const useCapture = () => useContext(CaptureContext)
