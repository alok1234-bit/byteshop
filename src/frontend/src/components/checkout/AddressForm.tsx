import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Address } from "@/types";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

export type AddressFormData = Omit<Address, "id" | "isDefault"> & {
  phone: string;
  email: string;
  addressLine2?: string;
};

interface AddressFormProps {
  defaultValues?: Partial<AddressFormData>;
  onSubmit: (data: AddressFormData) => void;
  onCancel?: () => void;
  isLoading?: boolean;
  submitLabel?: string;
}

export function AddressForm({
  defaultValues,
  onSubmit,
  onCancel,
  isLoading = false,
  submitLabel = "Save Address",
}: AddressFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddressFormData>({ defaultValues });

  useEffect(() => {
    if (defaultValues) reset(defaultValues);
  }, [defaultValues, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {/* Full name */}
      <div className="space-y-1">
        <Label htmlFor="addr-fullName">Full name</Label>
        <Input
          id="addr-fullName"
          {...register("fullName", { required: "Full name is required" })}
          placeholder="Jane Doe"
          data-ocid="address.full_name_input"
        />
        {errors.fullName && (
          <p
            className="text-xs text-destructive"
            data-ocid="address.full_name_input.field_error"
          >
            {errors.fullName.message}
          </p>
        )}
      </div>

      {/* Street */}
      <div className="space-y-1">
        <Label htmlFor="addr-street">Street address</Label>
        <Input
          id="addr-street"
          {...register("addressLine1", {
            required: "Street address is required",
          })}
          placeholder="123 Main St"
          data-ocid="address.street_input"
        />
        {errors.addressLine1 && (
          <p
            className="text-xs text-destructive"
            data-ocid="address.street_input.field_error"
          >
            {errors.addressLine1.message}
          </p>
        )}
      </div>

      {/* Address line 2 */}
      <div className="space-y-1">
        <Label htmlFor="addr-line2">Apt / Suite (optional)</Label>
        <Input
          id="addr-line2"
          {...register("addressLine2")}
          placeholder="Apt 4B"
          data-ocid="address.line2_input"
        />
      </div>

      {/* City / State */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label htmlFor="addr-city">City</Label>
          <Input
            id="addr-city"
            {...register("city", { required: "City is required" })}
            placeholder="New York"
            data-ocid="address.city_input"
          />
          {errors.city && (
            <p
              className="text-xs text-destructive"
              data-ocid="address.city_input.field_error"
            >
              {errors.city.message}
            </p>
          )}
        </div>
        <div className="space-y-1">
          <Label htmlFor="addr-state">State</Label>
          <Input
            id="addr-state"
            {...register("state", { required: "State is required" })}
            placeholder="NY"
            data-ocid="address.state_input"
          />
          {errors.state && (
            <p
              className="text-xs text-destructive"
              data-ocid="address.state_input.field_error"
            >
              {errors.state.message}
            </p>
          )}
        </div>
      </div>

      {/* ZIP / Country */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label htmlFor="addr-zip">ZIP / Postal code</Label>
          <Input
            id="addr-zip"
            {...register("postalCode", { required: "ZIP code is required" })}
            placeholder="10001"
            data-ocid="address.zip_input"
          />
          {errors.postalCode && (
            <p
              className="text-xs text-destructive"
              data-ocid="address.zip_input.field_error"
            >
              {errors.postalCode.message}
            </p>
          )}
        </div>
        <div className="space-y-1">
          <Label htmlFor="addr-country">Country</Label>
          <Input
            id="addr-country"
            {...register("country", { required: "Country is required" })}
            placeholder="US"
            data-ocid="address.country_input"
          />
          {errors.country && (
            <p
              className="text-xs text-destructive"
              data-ocid="address.country_input.field_error"
            >
              {errors.country.message}
            </p>
          )}
        </div>
      </div>

      {/* Phone */}
      <div className="space-y-1">
        <Label htmlFor="addr-phone">Mobile Number</Label>
        <Input
          id="addr-phone"
          type="tel"
          {...register("phone", { required: "Mobile number is required" })}
          placeholder="Mobile Number"
          data-ocid="address.phone_input"
        />
        {errors.phone && (
          <p
            className="text-xs text-destructive"
            data-ocid="address.phone_input.field_error"
          >
            {errors.phone.message}
          </p>
        )}
      </div>

      {/* Email */}
      <div className="space-y-1">
        <Label htmlFor="addr-email">Email Address</Label>
        <Input
          id="addr-email"
          type="email"
          {...register("email", {
            required: "Email address is required",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Enter a valid email address",
            },
          })}
          placeholder="Email Address"
          data-ocid="address.email_input"
        />
        {errors.email && (
          <p
            className="text-xs text-destructive"
            data-ocid="address.email_input.field_error"
          >
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="flex gap-2 pt-2">
        <Button
          type="submit"
          disabled={isLoading}
          className="flex-1 font-display font-medium"
          data-ocid="address.submit_button"
        >
          {isLoading ? "Saving…" : submitLabel}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            data-ocid="address.cancel_button"
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
