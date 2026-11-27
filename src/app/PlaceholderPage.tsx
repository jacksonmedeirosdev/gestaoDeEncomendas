import { EmptyState } from '../components/ui'
import { PageContainer } from '../components/layout/PageContainer'

interface PlaceholderPageProps {
  title: string
  description: string
  emptyTitle: string
  emptyDescription: string
}

export function PlaceholderPage({
  title,
  description,
  emptyTitle,
  emptyDescription,
}: PlaceholderPageProps) {
  return (
    <PageContainer title={title} description={description}>
      <EmptyState title={emptyTitle} description={emptyDescription} />
    </PageContainer>
  )
}
