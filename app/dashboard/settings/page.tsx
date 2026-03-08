import Link from 'next/link';
import Image from 'next/image';
import { ExternalLink } from 'lucide-react';
import { storeConfig } from '@/lib/store-config';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div className="p-6 max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Settings</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Store configuration</p>
        </div>
        <Link
          href="/order"
          target="_blank"
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ExternalLink className="h-4 w-4" />
          Customer View
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Store Identity</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Logo preview */}
          <div className="flex items-center gap-3 mb-4 p-3 rounded-lg bg-muted">
            <Image
              src={storeConfig.logo}
              alt={storeConfig.name}
              width={48}
              height={48}
              className="shrink-0"
            />
            <div>
              <p className="font-semibold">{storeConfig.name}</p>
              <p className="text-sm text-muted-foreground">{storeConfig.description}</p>
            </div>
          </div>

          <Separator />

          <Row label="Store name" value={storeConfig.name} />
          <Separator />
          <Row label="Slug" value={<code className="font-mono text-xs bg-muted px-1.5 py-0.5 rounded">{storeConfig.slug}</code>} />
          <Separator />
          <Row label="Currency" value={<Badge variant="secondary">{storeConfig.currency}</Badge>} />
          <Separator />
          <Row
            label="Tax rate"
            value={`${(storeConfig.taxRate * 100).toFixed(0)}% (${storeConfig.currency})`}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Brand Colors</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {Object.entries(storeConfig.brand).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between py-1.5">
              <span className="text-sm text-muted-foreground capitalize">
                {key.replace(/([A-Z])/g, ' $1')}
              </span>
              <div className="flex items-center gap-2">
                <div
                  className="h-5 w-5 rounded border border-border"
                  style={{ background: value }}
                />
                <code className="text-xs font-mono text-muted-foreground">{value}</code>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
