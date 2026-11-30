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
      <EmptyState
        title="Pengguna tidak ditemukan"
        action={<LinkButton to="/pengguna" variant="secondary">Kembali ke Pengguna</LinkButton>}
      />
    )
  }

  return <UserForm key={id ?? 'new'} initial={data} isEdit={isEdit} />
}