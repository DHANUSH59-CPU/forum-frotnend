import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useAppDispatch, useAppSelector } from "@/store/appStore"
import { createPost } from "@/store/postSlice"
import { Plus } from "lucide-react"

export function PostForm() {
  const dispatch = useAppDispatch()
  const { loading } = useAppSelector((state) => state.postSlice)
  const { user } = useAppSelector((state) => state.authSlice)

  const [formData, setFormData] = useState({
    title: "",
    content: "",
  })

  const [errors, setErrors] = useState<{
    title?: string
    content?: string
  }>({})

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    // Clear error when user starts typing
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const validateForm = () => {
    const newErrors: typeof errors = {}

    if (!formData.title.trim()) {
      newErrors.title = "Title is required"
    }

    if (!formData.content.trim()) {
      newErrors.content = "Content is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    try {
      await dispatch(
        createPost({
          title: formData.title.trim(),
          content: formData.content.trim(),
        })
      ).unwrap()

      // Clear form on success
      setFormData({ title: "", content: "" })
      setErrors({})
    } catch (error) {
      console.error("Failed to create post:", error)
    }
  }

  if (!user) {
    return null
  }

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>Create New Post</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="title">Title</FieldLabel>
              <Input
                id="title"
                name="title"
                type="text"
                placeholder="Enter post title..."
                value={formData.title}
                onChange={handleChange}
                required
                aria-invalid={!!errors.title}
              />
              {errors.title && (
                <p className="text-destructive text-sm mt-1">{errors.title}</p>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="content">Content</FieldLabel>
              <Textarea
                id="content"
                name="content"
                placeholder="Write your post content..."
                value={formData.content}
                onChange={handleChange}
                rows={4}
                required
                aria-invalid={!!errors.content}
              />
              {errors.content && (
                <p className="text-destructive text-sm mt-1">{errors.content}</p>
              )}
            </Field>

            <Field>
              <Button type="submit" disabled={loading} className="gap-2">
                <Plus className="h-4 w-4" />
                {loading ? "Creating..." : "Create Post"}
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}

