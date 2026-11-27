import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useUiStore } from '@/stores/ui'
import { TextField, TextAreaField } from '@/components/ui/FormikField'
import IconBase from '@/components/ui/IconBase'

export default function ContactPage() {
  const { t } = useTranslation()
  usePageTitle(t('contact.title'))
  const notify = useUiStore((s) => s.notifySuccess)

  const schema = Yup.object({
    name: Yup.string().required(t('contact.errors.name')),
    email: Yup.string().email(t('contact.errors.email')).required(t('contact.errors.email')),
    message: Yup.string().required(t('contact.errors.message')),
  })

  const info = [
    { icon: 'map-pin', text: t('contact.address') },
    { icon: 'mail', text: 'contato@graficaexpress.com' },
    { icon: 'phone', text: '(11) 4000-1000' },
    { icon: 'clock', text: t('contact.hours') },
  ]

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-heading">{t('contact.title')}</h1>
        <p className="mt-2 text-muted">{t('contact.subtitle')}</p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="surface-card rounded-2xl border p-6">
            <Formik
              initialValues={{ name: '', email: '', subject: '', message: '' }}
              validationSchema={schema}
              onSubmit={(_values, { resetForm }) => {
                notify(t('contact.sent'))
                resetForm()
              }}
            >
              <Form className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField name="name" label={t('contact.name')} />
                  <TextField name="email" label={t('contact.email')} type="email" />
                </div>
                <TextField name="subject" label={t('contact.subject')} />
                <TextAreaField name="message" label={t('contact.message')} rows={5} />
                <button
                  type="submit"
                  className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
                >
                  <IconBase name="mail" size={16} /> {t('contact.send')}
                </button>
              </Form>
            </Formik>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="surface-card rounded-2xl border p-6">
            <h2 className="text-base font-semibold text-heading">{t('contact.infoTitle')}</h2>
            <ul className="mt-4 space-y-4">
              {info.map((i) => (
                <li key={i.icon} className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                    <IconBase name={i.icon} size={18} />
                  </span>
                  <span className="text-sm text-body">{i.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
