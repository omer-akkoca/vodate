import { useNavigate } from "react-router";
import { FiLoader } from "react-icons/fi";
import { toast } from "sonner";
import { useCategories, useCreateCategory } from "../actions/categories";
import BackLink from "../components/BackLink";
import CategoryForm from "../components/categories/CategoryForm";
import { translateCategoryError } from "../lib/categoryErrors";
import type { CategoryUpdate } from "../types/categories";

export default function NewCategoryScreen() {
  const navigate = useNavigate();
  const { data: categories, isPending } = useCategories();
  const createCategory = useCreateCategory();

  const onSubmit = (values: CategoryUpdate) => {
    createCategory.mutate(values, {
      onSuccess: (category) => {
        toast.success("Kategori eklendi.");
        navigate(`/categories/${category.id}`, { replace: true });
      },
      onError: (error) =>
        toast.error(
          translateCategoryError(error, "Kategori eklenemedi. Lütfen tekrar deneyin."),
        ),
    });
  };

  // Sıra varsayılan olarak listenin sonuna gelsin.
  const nextPosition = categories?.length
    ? Math.max(...categories.map((category) => category.position)) + 1
    : 0;

  return (
    <div className="mx-auto flex flex-col gap-6">
      <BackLink to="/categories" label="Kategoriler" />
      <h1 className="text-2xl font-semibold">Yeni kategori</h1>

      {isPending ? (
        <div className="flex justify-center py-10">
          <FiLoader className="size-5 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <CategoryForm
          defaultValues={{
            name: "",
            slug: "",
            description: "",
            emoji: "",
            position: nextPosition,
          }}
          onSubmit={onSubmit}
          isPending={createCategory.isPending}
          submitLabel="Kategori ekle"
        />
      )}
    </div>
  );
}
