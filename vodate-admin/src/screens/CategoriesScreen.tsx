import { Link, useNavigate } from "react-router";
import { FiLoader, FiPlus } from "react-icons/fi";
import { useCategories } from "../actions/categories";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function CategoriesScreen() {
  const navigate = useNavigate();
  const { data: categories, isPending, error } = useCategories();

  return (
    <div className="mx-auto flex flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Kategoriler</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Düzenlemek için bir kategoriye tıklayın.
          </p>
        </div>
        <Button asChild>
          <Link to="/categories/new">
            <FiPlus className="size-4" />
            Yeni kategori
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent>
          {isPending ? (
            <div className="flex justify-center py-10">
              <FiLoader className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <p className="py-10 text-center text-sm text-destructive">
              Kategoriler yüklenemedi.
            </p>
          ) : categories.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              Henüz kategori yok.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Sıra</TableHead>
                  <TableHead className="w-16">Emoji</TableHead>
                  <TableHead>Ad</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead className="w-24">Durum</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((category) => (
                  <TableRow
                    key={category.id}
                    tabIndex={0}
                    className="cursor-pointer"
                    onClick={() => navigate(`/categories/${category.id}`)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        navigate(`/categories/${category.id}`);
                      }
                    }}
                  >
                    <TableCell>{category.position}</TableCell>
                    <TableCell className="text-lg">{category.emoji}</TableCell>
                    <TableCell className="font-medium">{category.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {category.slug}
                    </TableCell>
                    <TableCell>
                      {category.is_active ? (
                        <Badge variant="secondary">Aktif</Badge>
                      ) : (
                        <Badge variant="destructive">Pasif</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
