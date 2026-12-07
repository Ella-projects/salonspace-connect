import { supabase } from '@/integrations/supabase/client';

export interface CityAlert {
  id: string;
  city: string;
}

export async function getAlerts(): Promise<CityAlert[]> {
  const { data, error } = await (supabase as any)
    .from('city_alerts')
    .select('id, city')
    .order('created_at', { ascending: true });
  if (error) {
    console.error('Error fetching alerts:', error);
    return [];
  }
  return data;
}

export async function addAlert(userId: string, city: string): Promise<void> {
  const { error } = await (supabase as any)
    .from('city_alerts')
    .insert({ user_id: userId, city: city.trim() });
  if (error) {
    throw new Error(
      error.code === '23505'
        ? 'You already have an alert for that city'
        : error.code === '42501'
          ? 'You can have up to 5 alerts'
          : 'The alert could not be saved'
    );
  }
}

export async function removeAlert(id: string): Promise<void> {
  const { error } = await (supabase as any).from('city_alerts').delete().eq('id', id);
  if (error) throw new Error('The alert could not be removed');
}
