import UserForm from '../components/users/UserForm'
import { LinkButton } from '../components/ui/Button'
import { EmptyState, PageLoading } from '../components/ui/Feedback'
import { useAuth } from '../context/AuthContext'
import { useQuery } from '../hooks/useQuery'
import { userService } from '../services/userService'

export default function OwnerProfileEditPage() {
    const { user } = useAuth()
    const { data, loading, error } = useQuery(`user-self-${user.id}`, () => userService.get(user.id))

    if (loading) return <PageLoading />
    if (error || !data) {
        return (
            <EmptyState
                title="Data akun tidak ditemukan"
                action={<LinkButton to="/profil" variant="secondary">Kembali ke Profil</LinkButton>}
            />
        )
    }

    return (
        <UserForm key={data.id} initial={data} isEdit self cancelTo="/profil" successTo="/profil" />
    )
}