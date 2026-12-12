import { useParams } from 'react-router-dom'
import UserForm from '../components/users/UserForm'
import { LinkButton } from '../components/ui/Button'
import { EmptyState, PageLoading } from '../components/ui/Feedback'
import { useQuery } from '../hooks/useQuery'
import { userService } from '../services/userService'

export default function UserFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const { data, loading, error } = useQuery(`user-form-${id ?? 'new'}`, () =>
    isEdit ? userService.get(id) : Promise.resolve(null),
  )

  if (isEdit && loading) return <PageLoading />
  if (isEdit && (error || !data)) {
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
          title="Pengguna tidak ditemukan"
          action={<LinkButton to="/pengguna" variant="secondary">Kembali ke Pengguna</LinkButton>}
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
        <UserForm key={id ?? 'new'} initial={data} isEdit={isEdit} />
      </div>
    </div>
  )
}