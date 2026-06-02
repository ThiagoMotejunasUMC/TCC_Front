import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './context/authContext'
import AppRouter from './routes/appRouter'
import { Toaster } from 'sonner'
import './index.css'

const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <BrowserRouter>
            <QueryClientProvider client={queryClient}>
                <AuthProvider>
                    <AppRouter />
                    <Toaster richColors position="top-right" />
                </AuthProvider>
            </QueryClientProvider>
        </BrowserRouter>
    </StrictMode>
)