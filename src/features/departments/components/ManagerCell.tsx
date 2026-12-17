import { PersonCell, useEmployeeCard } from '@/components/shared'

interface Props {
  userId: number | null
  size?: 'xs' | 'sm' | 'md'
}

export function ManagerCell({ userId, size = 'sm' }: Props) {
  const card = useEmployeeCard(userId ?? 0, userId !== null)

  if (userId === null) return <span className="text-ink-400">—</span>
  if (!card.data) return <span className="text-ink-400">…</span>

  return (
    <PersonCell
      userId={userId}
      name={card.data.fullName}
      src={card.data.profileImage}
      subtitle={card.data.position}
      size={size}
    />
  )
}