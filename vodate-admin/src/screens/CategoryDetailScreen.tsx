import { useState } from "react";
import { useParams } from "react-router";
import { FiCheckCircle, FiLoader, FiSlash } from "react-icons/fi";
import { toast } from "sonner";
import {
  useCategory,
  useSetCategoryActive,
  useUpdateCategory,
} from "../actions/categories";
import BackLink from "../components/BackLink";
import CategoryForm from "../components/categories/CategoryForm";
import { translateCategoryError } from "../lib/categoryErrors";
import { formatDateTime } from "../lib/format";
import type { CategoryFormValues } from "../schemas/categories";
import type { Category, CategoryUpdate } from "../types/categories";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function toFormValues(category: Category): CategoryFormValues {
  return {
    name: category.name,
    slug: category.slug,
    description: category.description ?? "",
    emoji: category.emoji ?? "",
    position: category.position,
  };
}

export default function CategoryDetailScreen() {
  const { id: idParam } = useParams();
  const id = Number(idParam);
  const { data: category, isPending, error } = useCategory(id);

  if (!Number.isInteger(id) || error) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        <BackLink to="/categories" label="Kategoriler" />
        <p className="text-sm text-destructive">Kategori bulunamadı.</p>
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="flex justify-center py-10">
        <FiLoader className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <CategoryEditor category={category} />
  );
}

function CategoryEditor({ category }: { category: Category }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const updateCategory = useUpdateCategory();
  const setCategoryActive = useSetCategoryActive();

  const onSubmit = (values: CategoryUpdate) => {
    updateCategory.mutate(
      { id: category.id, values },
      {
        onSuccess: () => toast.success("Kategori güncellendi."),
        onError: (error) =>
          toast.error(
            translateCategoryError(error, "Kategori kaydedilemedi. Lütfen tekrar deneyin."),
          ),
      },
    );
  };

  // Aktifse pasif yapılacak, pasifse aktif yapılacak.
  const nextActive = !category.is_active;

  const onConfirmToggle = () => {
    setCategoryActive.mutate(
      { id: category.id, isActive: nextActive },
      {
        onSuccess: () => {
          setConfirmOpen(false);
          toast.success(
            nextActive ? "Kategori aktif yapıldı." : "Kategori pasif yapıldı.",
          );
        },
        onError: (error) =>
          toast.error(
            translateCategoryError(
              error,
              "Kategorinin durumu değiştirilemedi. Lütfen tekrar deneyin.",
            ),
          ),
      },
    );
  };

  return (
    <div className="mx-auto flex flex-col gap-6">
      <BackLink to="/categories" label="Kategoriler" />

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex items-center">
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            {category.emoji && <span>{category.emoji}</span>}
            <span className="truncate">{category.name}</span>
          </h1>
          {category.is_active ? (
            <Badge variant="secondary" className="mt-2">
              Aktif
            </Badge>
          ) : (
            <Badge variant="destructive" className="mt-2">
              Pasif
            </Badge>
          )}
        </div>

        <Button
          type="button"
          className={
            nextActive
              ? "bg-emerald-600 text-white hover:bg-emerald-600/90"
              : "bg-destructive text-white hover:bg-destructive/90"
          }
          onClick={() => setConfirmOpen(true)}
        >
          {nextActive ? (
            <FiCheckCircle className="size-4" />
          ) : (
            <FiSlash className="size-4" />
          )}
          {nextActive ? "Aktif yap" : "Pasif yap"}
        </Button>
      </div>

      <CategoryForm
        // Kayıttan sonra sunucudaki güncel değerlerle formu yeniden kur.
        key={category.updated_at}
        defaultValues={toFormValues(category)}
        onSubmit={onSubmit}
        isPending={updateCategory.isPending}
        submitLabel="Kaydet"
        requireChanges
        info={
          <div className="grid gap-4 sm:grid-cols-3">
            <ReadOnlyField label="ID" value={String(category.id)} />
            <ReadOnlyField
              label="Oluşturulma"
              value={formatDateTime(category.created_at)}
            />
            <ReadOnlyField
              label="Güncellenme"
              value={formatDateTime(category.updated_at)}
            />
          </div>
        }
      />

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>
              {nextActive
                ? "Bu kategoriyi aktif yapmak istediğine emin misin?"
                : "Bu kategoriyi pasif yapmak istediğine emin misin?"}
            </DialogTitle>
            <DialogDescription>
              {nextActive
                ? `“${category.name}” uygulamada tekrar görünecek.`
                : `“${category.name}” uygulamada artık görünmeyecek.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={setCategoryActive.isPending}>
                Hayır
              </Button>
            </DialogClose>
            <Button
              className={
                nextActive
                  ? "bg-emerald-600 text-white hover:bg-emerald-600/90"
                  : "bg-destructive text-white hover:bg-destructive/90"
              }
              onClick={onConfirmToggle}
              disabled={setCategoryActive.isPending}
              aria-busy={setCategoryActive.isPending}
            >
              {setCategoryActive.isPending && (
                <FiLoader className="size-4 animate-spin" />
              )}
              Evet
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm">{value}</span>
    </div>
  );
}
