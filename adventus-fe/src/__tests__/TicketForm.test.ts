import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TicketForm from '@/components/domains/TicketForm.vue'

describe('TicketForm', () => {
  it('renders all form fields', () => {
    const wrapper = mount(TicketForm, {
      props: {
        submitting: false,
        serverError: null,
      },
    })

    expect(wrapper.find('input#requesterName').exists()).toBe(true)
    expect(wrapper.find('input#title').exists()).toBe(true)
    expect(wrapper.find('textarea#description').exists()).toBe(true)
    expect(wrapper.find('select#priority').exists()).toBe(true)
    expect(wrapper.find('select#category').exists()).toBe(true)
  })

  it('shows validation errors for empty form submission', async () => {
    const wrapper = mount(TicketForm, {
      props: {
        submitting: false,
        serverError: null,
      },
    })

    await wrapper.find('form').trigger('submit')
    await wrapper.vm.$nextTick()

    const errorMessages = wrapper.findAll('.text-red-600')
    expect(errorMessages.length).toBeGreaterThan(0)
  })

  it('disables submit button when submitting', () => {
    const wrapper = mount(TicketForm, {
      props: {
        submitting: true,
        serverError: null,
      },
    })

    const button = wrapper.find('button[type="submit"]')
    expect(button.attributes('disabled')).toBeDefined()
  })

  it('shows server error when provided', () => {
    const wrapper = mount(TicketForm, {
      props: {
        submitting: false,
        serverError: 'Server validation failed',
      },
    })

    expect(wrapper.text()).toContain('Server validation failed')
  })

  it('emits submit event with valid data', async () => {
    const wrapper = mount(TicketForm, {
      props: {
        submitting: false,
        serverError: null,
      },
    })

    await wrapper.find('input#requesterName').setValue('John Doe')
    await wrapper.find('input#title').setValue('Test Ticket')
    await wrapper.find('textarea#description').setValue('A detailed description')
    await wrapper.find('select#priority').setValue('HIGH')
    await wrapper.find('select#category').setValue('IT')

    await wrapper.find('form').trigger('submit')

    expect(wrapper.emitted('submit')).toBeTruthy()
    expect(wrapper.emitted('submit')![0][0]).toEqual({
      requesterName: 'John Doe',
      title: 'Test Ticket',
      description: 'A detailed description',
      priority: 'HIGH',
      category: 'IT',
    })
  })
})
