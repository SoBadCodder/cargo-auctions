import { Box, Stack, Typography } from '@mui/material';

import type { AuctionDetailVm } from '@/entities/auction';
import InfoRow from '@/shared/ui/info-row.component';
import Section from '@/shared/ui/section.component';

interface InfoTabProps {
  vm: AuctionDetailVm;
}

const columnsSx = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
  gap: 2,
  alignItems: 'start',
} as const;

const InfoTab = ({ vm }: InfoTabProps) => (
  <Stack spacing={2}>
    <Box sx={columnsSx}>
      <Section title="Организатор">
        <InfoRow label="Название" value={vm.organizer.name} />
        <InfoRow label="ИНН" value={vm.organizer.inn} />
        <InfoRow label="Рейтинг" value={vm.organizer.rating} />
      </Section>

      <Section title="Контакты">
        {vm.contacts ? (
          <>
            <InfoRow label="Контактное лицо" value={vm.contacts.person} />
            <InfoRow label="Телефон" value={vm.contacts.phone} />
            <InfoRow label="Email" value={vm.contacts.email} />
          </>
        ) : (
          <Typography variant="body2" color="text.secondary">
            Контакты скрыты организатором
          </Typography>
        )}
      </Section>
    </Box>

    <Section title="Маршрут">
      <Stack spacing={1}>
        {vm.route.map((point) => (
          <Box
            key={point.order}
            sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}
          >
            <Box>
              <Typography variant="caption" color="text.secondary">
                {point.kindLabel}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {point.cityName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {point.address}
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              {point.date}
            </Typography>
          </Box>
        ))}
      </Stack>
    </Section>

    <Box sx={columnsSx}>
      <Section title="Груз">
        <InfoRow label="Наименование" value={vm.cargo.name} />
        <InfoRow label="Вес" value={vm.cargo.weight} />
        <InfoRow label="Объём" value={vm.cargo.volume} />
        <InfoRow label="Тип кузова" value={vm.cargo.bodyTypeLabel} />
      </Section>

      <Section title="Требования к ТС">
        <InfoRow label="Типы кузова" value={vm.vehicle.bodyTypes} />
        <InfoRow label="Мин. грузоподъёмность" value={vm.vehicle.minCapacity} />
        <InfoRow label="Темп. режим" value={vm.vehicle.temperature} />
        <InfoRow label="Тип загрузки" value={vm.vehicle.loadingType} />
        <InfoRow label="ADR" value={vm.vehicle.adr ? 'Да' : 'Нет'} />
      </Section>

      <Section title="Оплата">
        <InfoRow label="Условия" value={vm.payment.typeLabel} />
        <InfoRow label="НДС" value={vm.payment.vatLabel} />
        <InfoRow label="Отсрочка" value={vm.payment.deferralDays} />
        <InfoRow label="Предоплата" value={vm.payment.prepayPercent} />
      </Section>

      <Section title="Параметры торгов">
        <InfoRow label="Текущая цена" value={vm.trading.currentPrice} />
        <InfoRow label="Доступная цена" value={vm.trading.availablePrice} />
        <InfoRow label="Стартовая цена" value={vm.trading.startPrice} />
        <InfoRow label="Мин. / Макс." value={`${vm.trading.minPrice} / ${vm.trading.maxPrice}`} />
        <InfoRow label="Шаг ставки" value={vm.trading.bidStep} />
        <InfoRow label="Цена за км" value={vm.trading.pricePerKm} />
      </Section>
    </Box>

    {vm.myBet ? (
      <Section title="Моя ставка">
        <InfoRow label="Цена" value={vm.myBet.price} />
        <InfoRow label="Место в рейтинге" value={vm.myBet.place} />
        <InfoRow label="Статус" value={vm.myBet.statusLabel} />
      </Section>
    ) : null}
  </Stack>
);

export default InfoTab;
