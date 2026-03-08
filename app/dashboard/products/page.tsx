import Image from "next/image";
import {
  categories,
  products,
  toppings,
  sauces,
  getProductsByCategory,
  getToppingById,
  getSauceById,
} from "@/lib/menu";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function formatPrice(price: number) {
  return `$${price.toFixed(2)}`;
}

function ProductCard({ product }: { product: (typeof products)[number] }) {
  const defaultToppingNames = product.defaultToppings
    .map((id: string) => getToppingById(id)?.name)
    .filter((n): n is string => Boolean(n));
  const defaultSauceNames = product.defaultSauces
    .map((id: string) => getSauceById(id)?.name)
    .filter((n): n is string => Boolean(n));

  return (
    <Card className="overflow-hidden">
      <div className="relative aspect-square w-full bg-muted">
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
            No image
          </div>
        )}
        {product.isFeatured && (
          <Badge className="absolute top-2 left-2" variant="default">
            Featured
          </Badge>
        )}
      </div>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base">{product.name}</CardTitle>
          <span className="shrink-0 font-semibold text-sm">
            {formatPrice(product.basePrice)}
          </span>
        </div>
        <CardDescription className="text-xs line-clamp-2">
          {product.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-1">
        {product.variants?.map((v: { id: string; name: string; price: number }) => (
          <Badge key={v.id} variant="outline" className="text-[10px]">
            {v.name} {formatPrice(v.price)}
          </Badge>
        ))}
        {defaultToppingNames.map((name: string) => (
          <Badge key={name} variant="secondary" className="text-[10px]">{name}</Badge>
        ))}
        {defaultSauceNames.map((name: string) => (
          <Badge key={name} variant="secondary" className="text-[10px]">{name}</Badge>
        ))}
        {product.toppingsCustomizable && (
          <Badge variant="default" className="text-[10px]">Customizable</Badge>
        )}
        {!product.isActive && (
          <Badge variant="destructive" className="text-[10px]">Inactive</Badge>
        )}
      </CardContent>
    </Card>
  );
}

function ToppingCard({
  item,
}: {
  item: { id: string; name: string; price: number; image: string | null };
}) {
  return (
    <Card className="overflow-hidden">
      <div className="relative aspect-square w-full bg-muted">
        {item.image ? (
          <Image src={item.image} alt={item.name} fill className="object-cover" sizes="20vw" />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground text-sm">
            No image
          </div>
        )}
      </div>
      <CardHeader className="p-3">
        <CardTitle className="text-sm">{item.name}</CardTitle>
        <CardDescription className="text-xs">
          {item.price > 0 ? `+${formatPrice(item.price)}` : "Free"}
        </CardDescription>
      </CardHeader>
    </Card>
  );
}

export default function ProductsPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Products</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {products.length} products across {categories.length} categories
        </p>
      </div>

      <Tabs defaultValue={categories[0].id}>
        <div className="overflow-x-auto no-scrollbar">
        <TabsList className="w-max">
          {categories.map((cat) => (
            <TabsTrigger key={cat.id} value={cat.id}>
              {cat.name}
              <Badge variant="secondary" className="ml-1.5 text-[10px]">
                {getProductsByCategory(cat.id).length}
              </Badge>
            </TabsTrigger>
          ))}
          <TabsTrigger value="toppings">
            Toppings
            <Badge variant="secondary" className="ml-1.5 text-[10px]">{toppings.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="burger-sauces">
            Sauces
            <Badge variant="secondary" className="ml-1.5 text-[10px]">{sauces.length}</Badge>
          </TabsTrigger>
        </TabsList>
        </div>

        {categories.map((cat) => (
          <TabsContent key={cat.id} value={cat.id}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {getProductsByCategory(cat.id).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </TabsContent>
        ))}

        <TabsContent value="toppings">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {toppings.map((t) => <ToppingCard key={t.id} item={t} />)}
          </div>
        </TabsContent>

        <TabsContent value="burger-sauces">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {sauces.map((s) => <ToppingCard key={s.id} item={s} />)}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
