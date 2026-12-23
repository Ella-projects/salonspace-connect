
import React, { useState } from "react";
import { Building, MapPin, PoundSterling, Info, Calendar, Users, CalendarOff } from "lucide-react";
import { useForm, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { DateRange } from "react-day-picker";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DateRangePicker } from "@/components/DateRangePicker";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AmenityPicker } from "@/components/salon/AmenityPicker";
import { hourLabel } from "@/lib/hours";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const optionalNumber = (message: string, min = 0) =>
  z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    z.coerce.number().min(min, message).optional()
  );

export const salonFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  address: z.string().min(5, "Address must be at least 5 characters"),
  city: z.string().min(2, "City must be at least 2 characters"),
  dailyRate: z.coerce.number().min(1, "Rate must be at least £1"),
  // Optional: left empty means no weekly price
  weeklyRate: z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    z.coerce.number().min(1, "Rate must be at least £1").optional()
  ),
  // Optional: an hourly rate needs opening and closing hours
  hourlyRate: optionalNumber("Rate must be at least £1", 1),
  openHour: optionalNumber("Choose an opening hour"),
  closeHour: optionalNumber("Choose a closing hour"),
  spaces: z.coerce.number().min(1, "Must have at least 1 chair"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  hasAvailability: z.boolean().default(true),
  amenities: z.array(z.string()).default([]),
}).superRefine((values, context) => {
  const { hourlyRate, openHour, closeHour } = values;
  if (hourlyRate === undefined && openHour === undefined && closeHour === undefined) return;
  if (hourlyRate === undefined) {
    context.addIssue({ code: "custom", path: ["hourlyRate"], message: "Enter the hourly rate" });
  }
  if (openHour === undefined || closeHour === undefined || openHour >= closeHour) {
    context.addIssue({ code: "custom", path: ["closeHour"], message: "Choose an opening hour before the closing hour" });
  }
});

export type SalonFormValues = z.infer<typeof salonFormSchema>;

type RateTab = "daily" | "weekly" | "hourly";

interface SalonFormProps {
  onSubmit: (values: SalonFormValues) => void;
  dateRange: DateRange | undefined;
  onDateRangeChange: (dateRange: DateRange | undefined) => void;
  isSubmitting: boolean;
  defaultValues?: SalonFormValues;
  children?: React.ReactNode;
}

export function SalonForm({
  onSubmit,
  dateRange,
  onDateRangeChange,
  isSubmitting,
  defaultValues = {
    name: "",
    address: "",
    city: "",
    dailyRate: undefined,
    spaces: 1,
    description: "",
    hasAvailability: true,
    amenities: [],
  },
  children
}: SalonFormProps) {
  const form = useForm<SalonFormValues>({
    resolver: zodResolver(salonFormSchema),
    defaultValues,
  });
  
  const [rateTab, setRateTab] = useState<RateTab>("daily");
  const [daily, weekly, hourlyRate] = form.watch(["dailyRate", "weeklyRate", "hourlyRate"]);
  const rateTabs: { value: RateTab; label: string; rate?: number }[] = [
    { value: "daily", label: "Daily", rate: daily },
    { value: "weekly", label: "Weekly", rate: weekly },
    { value: "hourly", label: "Hourly", rate: hourlyRate },
  ];
  // An error on a hidden tab would otherwise look like the button does nothing
  const showFirstRateError = (errors: FieldErrors<SalonFormValues>) => {
    if (errors.dailyRate) setRateTab("daily");
    else if (errors.weeklyRate) setRateTab("weekly");
    else if (errors.hourlyRate || errors.openHour || errors.closeHour) setRateTab("hourly");
  };

  // Watch the hasAvailability field to conditionally show date picker
  const hasAvailability = form.watch("hasAvailability");

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit, showFirstRateError)} className="space-y-6">
        <div className="space-y-6">
          <section className="space-y-4">
            <div>
              <h3 className="font-medium">About your salon</h3>
            </div>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Salon Name</FormLabel>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <FormControl>
                      <Input
                        placeholder="Enter your salon name"
                        className="pl-10"
                        {...field}
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <FormControl>
                        <Input
                          placeholder="Street address"
                          className="pl-10"
                          {...field}
                        />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="City"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <div className="relative">
                    <Info className="absolute left-3 top-3 text-muted-foreground h-4 w-4" />
                    <FormControl>
                      <Textarea
                        placeholder="Describe your salon space, amenities, and what makes it special..."
                        className="pl-10 min-h-[120px]"
                        {...field}
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </section>

          <section className="space-y-4 border-t pt-6">
            <div>
              <h3 className="font-medium">Pricing</h3>
              <p className="text-sm text-muted-foreground">Set a day rate. Weekly and hourly rates are optional</p>
            </div>
            <Tabs value={rateTab} onValueChange={(value) => setRateTab(value as RateTab)}>
              <TabsList className="grid h-auto w-full grid-cols-3">
                {rateTabs.map(({ value, label, rate }) => (
                  <TabsTrigger key={value} value={value} className="flex-col gap-0.5 py-2">
                    <span>{label}</span>
                    <span className="text-xs font-normal tabular-nums text-muted-foreground">
                      {rate ? `£${rate}` : value === "daily" ? "Required" : "Optional"}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>

              {/* All three stay mounted so nothing typed is lost when switching */}
              <TabsContent value="daily" forceMount className="pt-2 data-[state=inactive]:hidden">
                <FormField
                  control={form.control}
                  name="dailyRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Daily Rate (£)</FormLabel>
                      <div className="relative">
                        <PoundSterling className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="0.00"
                            className="pl-10"
                            {...field}
                          />
                        </FormControl>
                      </div>
                      <FormDescription>
                        Enter the daily rate in pounds
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              <TabsContent value="weekly" forceMount className="pt-2 data-[state=inactive]:hidden">
                <FormField
                  control={form.control}
                  name="weeklyRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Weekly rate (£, optional)</FormLabel>
                      <div className="relative">
                        <PoundSterling className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="0.00"
                            className="pl-10"
                            {...field}
                            value={(field.value as number | undefined) ?? ""}
                          />
                        </FormControl>
                      </div>
                      <FormDescription>
                        The price for each 7 days booked, if lower than 7 day rates
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              <TabsContent value="hourly" forceMount className="space-y-3 pt-2 data-[state=inactive]:hidden">
                <p className="text-sm text-muted-foreground">
                  Let hairdressers book by the hour inside your opening hours. Leave all three empty to skip
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <FormField
                    control={form.control}
                    name="hourlyRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Rate per hour (£)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="0.00" {...field} value={(field.value as number | undefined) ?? ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {(["openHour", "closeHour"] as const).map((name) => (
                    <FormField
                      key={name}
                      control={form.control}
                      name={name}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{name === "openHour" ? "Opens" : "Closes"}</FormLabel>
                          <FormControl>
                            <select
                              className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                              value={(field.value as number | undefined) ?? ""}
                              onChange={(event) => field.onChange(event.target.value)}
                            >
                              <option value="">-</option>
                              {Array.from({ length: name === "openHour" ? 24 : 24 }, (_, index) =>
                                name === "openHour" ? index : index + 1
                              ).map((hour) => (
                                <option key={hour} value={hour}>{hourLabel(hour)}</option>
                              ))}
                            </select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </section>

          <section className="space-y-4 border-t pt-6">
            <div>
              <h3 className="font-medium">Chairs and availability</h3>
            </div>
            <div className="md:w-1/2">
              <FormField
                control={form.control}
                name="spaces"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Chair Spaces Available</FormLabel>
                    <div className="relative">
                      <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          placeholder="Number of chairs/spaces"
                          className="pl-10"
                          {...field}
                        />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="hasAvailability"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Availability Dates</FormLabel>
                    <FormDescription>
                      {field.value ? 'Set specific availability dates' : 'No specific availability dates'}
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            {hasAvailability && (
              <div>
                <DateRangePicker
                  dateRange={dateRange}
                  onDateRangeChange={onDateRangeChange}
                />
                {!dateRange?.from && (
                  <p className="text-sm font-medium text-destructive mt-1">
                    Please select at least a start date for availability
                  </p>
                )}
              </div>
            )}
          </section>

          <section className="space-y-4 border-t pt-6">
            <div>
              <h3 className="font-medium">What's included</h3>
              <p className="text-sm text-muted-foreground">Tick what a hairdresser can use without bringing their own</p>
            </div>
            <FormField
              control={form.control}
              name="amenities"
              render={({ field }) => (
                <FormItem>
                                      <AmenityPicker value={field.value} onChange={field.onChange} />
                </FormItem>
              )}
            />
          </section>

          <section className="space-y-4 border-t pt-6">
            <div>
              <h3 className="font-medium">Photos</h3>
            </div>
            <div>{children}</div>
          </section>
        </div>
      </form>
    </Form>
  );
}
