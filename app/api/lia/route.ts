import { createAdminClient } from "../../../lib/supabase/admin";
import { readAvailableSlots } from "../../lib/services/availability-service";
import { readClientCatalog } from "../../lib/services/catalog-service";
import { spaToday } from "../../lib/lia-faq";

const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

function json(payload: object, status = 200) {
  return Response.json(payload, { status, headers: { "Cache-Control": "no-store" } });
}

function validDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < spaToday()) return false;
  const parsed = new Date(date + "T00:00:00Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const serviceId = searchParams.get("serviceId") ?? "";
  const professionalId = searchParams.get("professionalId") ?? "";
  const date = searchParams.get("date") ?? "";
  const consult = searchParams.has("date") || searchParams.has("serviceId") || searchParams.has("professionalId");

  if (consult && (!uuid.test(serviceId) || !uuid.test(professionalId) || !validDate(date))) {
    return json({ error: "Escolha um serviço, uma profissional e uma data válida." }, 400);
  }

  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Supabase da Lia indisponível");
    }
    const db = createAdminClient();
    const catalog = await readClientCatalog(db);
    if (!consult) {
      const { data: settings } = await db.rpc("get_public_spa_settings");
      return json({
        today: spaToday(),
        businessHours: settings?.businessHours ?? undefined,
        offers: catalog.flatMap((offer) => offer.id && offer.professionalId
          ? [{
              serviceId: offer.id,
              service: offer.name,
              professionalId: offer.professionalId,
              professional: offer.professionalFullName || offer.professional,
              description: offer.description,
              category: offer.category,
              duration: offer.duration,
              price: offer.price,
            }]
          : []),
      });
    }

    if (!catalog.some((item) => item.id === serviceId && item.professionalId === professionalId)) {
      return json({ error: "Essa combinação não está disponível no catálogo atual." }, 404);
    }

    const slots = await readAvailableSlots(db, professionalId, serviceId, date);
    const times = [...new Set(slots
      .filter((slot) => Date.parse(slot.start) > Date.now())
      .map((slot) => slot.label)
      .filter((label) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(label)))];
    return json({ times });
  } catch {
    return json({ error: "Não consegui consultar a agenda agora. Tente novamente ou abra o agendamento." }, 503);
  }
}
