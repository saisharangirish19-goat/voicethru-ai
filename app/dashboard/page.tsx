import Image from "next/image";
import { storeConfig } from "@/lib/store-config";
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
        {product.variants && product.variants.length > 0 &&
          product.variants.map(
            (v: { id: string; name: string; price: number }) => (
              <Badge key={v.id} variant="outline" className="text-[10px]">
                {v.name} {formatPrice(v.price)}
              </Badge>
            )
          )}

        {defaultToppingNames.map((name: string) => (
          <Badge key={name} variant="secondary" className="text-[10px]">
            {name}
          </Badge>
        ))}

        {defaultSauceNames.map((name: string) => (
          <Badge key={name} variant="secondary" className="text-[10px]">
            {name}
          </Badge>
        ))}

        {product.toppingsCustomizable && (
          <Badge variant="default" className="text-[10px]">
            Customizable
          </Badge>
        )}

        {!product.isActive && (
          <Badge variant="destructive" className="text-[10px]">
            Inactive
          </Badge>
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
          <Image
            src={item.image}
            alt={item.name}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 50vw, 20vw"
          />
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


export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <div className="flex items-center gap-3">
        <Image
          src={storeConfig.logo}
          alt={storeConfig.name}
          width={48}
          height={48}
          className="shrink-0"
        />
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {storeConfig.name} Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            {storeConfig.description}
          </p>
        </div>
      </div>

      <Tabs defaultValue={categories[0].id}>
        <TabsList className="flex-wrap">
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
            <Badge variant="secondary" className="ml-1.5 text-[10px]">
              {toppings.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="burger-sauces">
            Burger Sauces
            <Badge variant="secondary" className="ml-1.5 text-[10px]">
              {sauces.length}
            </Badge>
          </TabsTrigger>
        </TabsList>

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
            {toppings.map((t) => (
              <ToppingCard key={t.id} item={t} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="burger-sauces">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {sauces.map((s) => (
              <ToppingCard key={s.id} item={s} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
