import UserForm from '../components/users/UserForm'
import { LinkButton } from '../components/ui/Button'
import { EmptyState } from '../components/ui/Feedback'
import { useAuth } from '../context/AuthContext'
import { useQuery } from '../hooks/useQuery'
import { userService } from '../services/userService'

export default function OwnerProfileEditPage() {
    const { user } = useAuth()
    const { data, loading, error } = useQuery(`user-self-${user.id}`, () => userService.get(user.id))

    if (loading) return null
    if (error || !data) {
        return (
            <div className="animate-[fadeSlideUp_0.3s_ease-out_both]">
                <style>{`
          @keyframes fadeSlideUp {
            from {
              opacity: 0;
              transform: translateY(8px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}</style>
                <EmptyState
                    title="Data akun tidak ditemukan"
                    action={<LinkButton to="/profil" variant="secondary">Kembali ke Profil</LinkButton>}
                />
            </div>
        )
    }

    return (
        <div className="space-y-4">
            <style>{`
        @keyframes fadeSlideUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

            <div className="animate-[fadeSlideUp_0.35s_ease-out_both]">
                <UserForm key={data.id} initial={data} isEdit self cancelTo="/profil" successTo="/profil" />
            </div>
        </div>
    )
}