import { mount, RouterLinkStub } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ArticleCard from '~/components/ArticleCard.vue'
import AuthorAvatar from '~/components/AuthorAvatar.vue'

describe('ArticleCard', () => {
  it('shows the title, author, date and an excerpt linking to the article', () => {
    const wrapper = mount(ArticleCard, {
      props: {
        article: {
          id: 7,
          title: 'Never store a password you can read',
          content:
            'First paragraph of the article.\n\nSecond paragraph, not in the excerpt.',
          date: '2026-11-19',
          author: 'Samir Haddad',
          authorId: 3,
        },
      },
      global: {
        components: { AuthorAvatar },
        stubs: { NuxtLink: RouterLinkStub },
      },
    })

    expect(wrapper.get('h2').text()).toBe('Never store a password you can read')
    expect(wrapper.getComponent(RouterLinkStub).props('to')).toBe('/article/7')
    expect(wrapper.text()).toContain('Samir Haddad')
    expect(wrapper.text()).toContain('November 19, 2026')
    expect(wrapper.text()).toContain('First paragraph of the article.')
    expect(wrapper.text()).not.toContain('Second paragraph')
    expect(wrapper.get('[aria-hidden="true"]').text()).toBe('SH')
  })
})
