import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import AdminHeader from './Header'

export default function Layout() {
  return (
    <div className="admin-layout">
      <Sidebar />
      <div className="main-content">
        <AdminHeader />
        <main className="page-area animate-fade">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
