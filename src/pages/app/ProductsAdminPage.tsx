import { useMemo, useState } from 'react'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { type ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePrintStore } from '@/stores/print'
import { useUiStore } from '@/stores/ui'
import { CATEGORIES, getCategory } from '@/data/stages'
import { formatCurrency } from '@/lib/format'
import type { CategoryId, Product } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import ModalBase from '@/components/ui/ModalBase'
import { TextField, SelectField, TextAreaField } from '@/components/ui/FormikField'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'

export default function ProductsAdminPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('productsAdmin.title'))
  const products = usePrintStore((s) => s.products)
  const addProduct = usePrintStore((s) => s.addProduct)
  const updateProduct = usePrintStore((s) => s.updateProduct)
  const removeProduct = usePrintStore((s) => s.removeProduct)
  const notify = useUiStore((s) => s.notifySuccess)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)

  function openNew() {
    setEditing(null)
    setModalOpen(true)
  }
  function openEdit(p: Product) {
    setEditing(p)
    setModalOpen(true)
  }

  const columns = useMemo<ColumnDef<Product, any>[]>(
    () => [
      {
        accessorKey: 'name',
        header: t('productsAdmin.name'),
        cell: (c) => <span className="font-medium text-heading">{c.row.original.name}</span>,
      },
      {
        accessorKey: 'category',
        header: t('productsAdmin.category'),
        cell: (c) => {
          const cat = getCategory(c.row.original.category)
          return <Badge color="gray" icon={cat.icon}>{t(`categories.${cat.nameKey}`)}</Badge>
        },
      },
      {
        accessorKey: 'basePrice',
        header: t('productsAdmin.basePrice'),
        cell: (c) => <span className="font-semibold text-heading">{formatCurrency(c.row.original.basePrice, i18n.language)}</span>,
      },
      {
        accessorKey: 'leadDays',
        header: t('productsAdmin.leadDays'),
        cell: (c) => <span className="text-muted">{c.row.original.leadDays}</span>,
      },
      {
        id: 'options',
        header: t('productsAdmin.options'),
        enableSorting: false,
        accessorFn: (p) => p.optionGroups.length,
        cell: (c) => <span className="text-muted">{c.row.original.optionGroups.length}</span>,
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        cell: (c) => (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => openEdit(c.row.original)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-brand-600"
              aria-label={t('common.edit')}
            >
              <IconBase name="edit" size={15} />
            </button>
            <button
              type="button"
              onClick={() => {
                removeProduct(c.row.original.id)
                notify(t('productsAdmin.deleted'))
              }}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500"
              aria-label={t('common.delete')}
            >
              <IconBase name="trash" size={15} />
            </button>
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, i18n.language]
  )

  const schema = Yup.object({
    name: Yup.string().required(t('productsAdmin.errors.name')),
    basePrice: Yup.number().min(0, t('productsAdmin.errors.price')).required(t('productsAdmin.errors.price')),
  })

  return (
    <>
      <PageHeader
        title={t('productsAdmin.title')}
        subtitle={t('productsAdmin.subtitle')}
        action={
          <button
            type="button"
            onClick={openNew}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} /> {t('productsAdmin.new')}
          </button>
        }
      />

      <DataTable columns={columns} data={products} pageSize={10} />

      <ModalBase
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('productsAdmin.editModalTitle') : t('productsAdmin.newModalTitle')}
        size="md"
      >
        <Formik
          initialValues={{
            name: editing?.name ?? '',
            category: editing?.category ?? ('cartao-visita' as CategoryId),
            basePrice: editing?.basePrice ?? 0,
            leadDays: editing?.leadDays ?? 3,
            description: editing?.description ?? '',
          }}
          validationSchema={schema}
          onSubmit={(values, { setSubmitting }) => {
            if (editing) {
              updateProduct(editing.id, {
                name: values.name,
                category: values.category,
                basePrice: Number(values.basePrice),
                leadDays: Number(values.leadDays),
                description: values.description,
              })
              notify(t('productsAdmin.updated'))
            } else {
              addProduct({
                slug: values.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
                name: values.name,
                category: values.category,
                description: values.description,
                imageSeed: `new-${Date.now()}`,
                basePrice: Number(values.basePrice),
                leadDays: Number(values.leadDays),
                rating: 5,
                reviews: 0,
                popular: false,
                optionGroups: [],
              })
              notify(t('productsAdmin.created'))
            }
            setSubmitting(false)
            setModalOpen(false)
          }}
        >
          <Form className="space-y-4">
            <TextField name="name" label={t('productsAdmin.name')} />
            <div className="grid grid-cols-2 gap-4">
              <SelectField name="category" label={t('productsAdmin.category')}>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{t(`categories.${c.nameKey}`)}</option>
                ))}
              </SelectField>
              <TextField name="leadDays" label={t('productsAdmin.leadDays')} type="number" min={1} />
            </div>
            <TextField name="basePrice" label={t('productsAdmin.basePrice')} type="number" min={0} step="0.01" />
            <TextAreaField name="description" label={t('quote.message')} rows={3} />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                {t('common.cancel')}
              </button>
              <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                {t('common.save')}
              </button>
            </div>
          </Form>
        </Formik>
      </ModalBase>
    </>
  )
}
