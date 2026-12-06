
import React, { useState } from "react";
import { Building, MapPin, PoundSterling, Info, Calendar, Users, CalendarOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { DateRange } from "react-day-picker";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DateRangePicker } from "@/components/DateRangePicker";
import { Switch } from "@/components/ui/switch";
import { AmenityPicker } from "@/components/salon/AmenityPicker";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

export const salonFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  address: z.string().min(5, "Address must be at least 5 characters"),
  city: z.string().min(2, "City must be at least 2 characters"),
  dailyRate: z.coerce.number().min(1, "Rate must be at least £1"),
  spaces: z.coerce.number().min(1, "Must have at least 1 chair"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  hasAvailability: z.boolean().default(true),
  amenities: z.array(z.string()).default([]),
});

export type SalonFormValues = z.infer<typeof salonFormSchema>;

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
  
  // Watch the hasAvailability field to conditionally show date picker
  const hasAvailability = form.watch("hasAvailability");

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-4">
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
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            
            <div>
              <FormField
                control={form.control}
                name="hasAvailability"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 mb-3">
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
                  {hasAvailability && (!dateRange?.from) && (
                    <p className="text-sm font-medium text-destructive mt-1">
                      Please select at least a start date for availability
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

          <FormField
            control={form.control}
            name="amenities"
            render={({ field }) => (
              <FormItem>
                <FormLabel>What's included</FormLabel>
                <FormDescription>Tick what a hairdresser can use without bringing their own</FormDescription>
                <AmenityPicker value={field.value} onChange={field.onChange} />
              </FormItem>
            )}
          />

          <div>
            <FormLabel>Photos</FormLabel>
            {children}
          </div>
        </div>
      </form>
    </Form>
  );
}
