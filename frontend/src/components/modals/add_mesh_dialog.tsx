import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {Textarea} from "@/components/ui/textarea";

const AddMeshDialog = () => {
    return (
        <Dialog>
            <form>
                <DialogTrigger render={
                    <Button className="bg-[#264D92] hover:bg-[#20407a] text-white text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 shrink-0">
                        Dodaj mesh
                    </Button>
                } />
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Dodaj mesh</DialogTitle>
                    </DialogHeader>
                    <FieldGroup>
                        <Field>
                            <Label htmlFor="name-1">Nazwa</Label>
                            <Input id="name-1" name="name" />
                        </Field>
                        <Field>
                            <Label htmlFor="description-1">Opis</Label>
                            <Textarea id="description-1" name="description" />
                        </Field>
                    </FieldGroup>
                    <DialogFooter>
                        <Button type="submit" className="bg-[#264D92] hover:bg-[#20407a] text-white text-xs font-medium px-5 py-2 rounded-lg cursor-pointer duration-200 shrink-0">
                            Dodaj mesh
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </form>
        </Dialog>
    )
}

export default AddMeshDialog;
