'use client'
import { FC } from 'react'
import { Layout } from './layout'
import { Container } from './container'
import { Typography } from './typography'

export const NotFoundContent: FC = () => (
  <Layout headerVariant="gray">
    <Container>
      <Typography variant="title" color="black">
        404: Not Found
      </Typography>
      <Typography variant="body" color="black">
        You just hit a route that doesn&#39;t exist... the sadness.
      </Typography>
    </Container>
  </Layout>
)
