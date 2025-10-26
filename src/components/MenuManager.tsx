'use client';

import { useState, ReactNode } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetDescription,
} from './ui/sheet';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useAppContext } from '@/context/AppContext';
import { MenuCategory, Dish } from '@/lib/types';
import { Edit, MoreVertical, Plus, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from './ui/dialog';
import { ScrollArea } from './ui/scroll-area';
import { Skeleton } from './ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Card } from './ui/card';
import { useIsMobile } from '@/hooks/use-mobile';

interface MenuManagerProps {
  children: ReactNode;
}

export function MenuManager({ children }: MenuManagerProps) {
  const { categories, dishes, addCategory, updateCategory, deleteCategory, addDish, updateDish, deleteDish, isCategoriesLoading, isDishesLoading } = useAppContext();
  const { toast } = useToast();
  
  const [isSheetOpen, setSheetOpen] = useState(false);
  const [isCatDialogOpen, setCatDialogOpen] = useState(false);
  const [isDishDialogOpen, setDishDialogOpen] = useState(false);
  const [isDeleteCatAlertOpen, setDeleteCatAlertOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<MenuCategory | null>(null);
  
  const [editingCategory, setEditingCategory] = useState<MenuCategory | null>(null);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  
  const [catName, setCatName] = useState('');
  const [dishName, setDishName] = useState('');
  const [dishCategory, setDishCategory] = useState('');
  const isMobile = useIsMobile();

  const handleOpenCatDialog = (cat: MenuCategory | null) => {
    setEditingCategory(cat);
    setCatName(cat ? cat.name : '');
    setCatDialogOpen(true);
  };

  const handleSaveCategory = () => {
    if (!catName.trim()) {
      toast({ title: "Error", description: "Category name cannot be empty.", variant: "destructive" });
      return;
    }
    if (editingCategory) {
      updateCategory(editingCategory.id, catName);
      toast({ title: "Success", description: "Category updated." });
    } else {
      addCategory(catName);
      toast({ title: "Success", description: "Category added." });
    }
    setCatDialogOpen(false);
  };

  const handleOpenDishDialog = (dish: Dish | null) => {
    setEditingDish(dish);
    setDishName(dish ? dish.name : '');
    setDishCategory(dish ? dish.categoryId : '');
    setDishDialogOpen(true);
  };

  const handleSaveDish = () => {
    if (!dishName.trim() || !dishCategory) {
      toast({ title: "Error", description: "Dish name and category are required.", variant: "destructive" });
      return;
    }
    if (editingDish) {
      updateDish(editingDish.id, dishName, dishCategory);
      toast({ title: "Success", description: "Dish updated." });
    } else {
      addDish(dishName, dishCategory);
      toast({ title: "Success", description: "Dish added." });
    }
    setDishDialogOpen(false);
  };

  const handleDeleteCategoryClick = (category: MenuCategory) => {
    setCategoryToDelete(category);
    setDeleteCatAlertOpen(true);
  };

  const confirmDeleteCategory = () => {
    if(categoryToDelete) {
      deleteCategory(categoryToDelete.id);
      setDeleteCatAlertOpen(false);
      setCategoryToDelete(null);
    }
  };
  
  const isLoading = isCategoriesLoading || isDishesLoading;

  return (
    <>
      <Sheet open={isSheetOpen} onOpenChange={setSheetOpen}>
        <SheetTrigger asChild>{children}</SheetTrigger>
        <SheetContent className="flex flex-col w-full sm:max-w-lg p-0" side={isMobile ? 'bottom' : 'right'}>
          <SheetHeader className='p-6'>
            <SheetTitle>Menu Management</SheetTitle>
            <SheetDescription>Add, edit, or delete categories and dishes.</SheetDescription>
          </SheetHeader>
          <div className="flex-1 min-h-0">
             <ScrollArea className="h-full">
                <div className="px-6 pb-6 space-y-4">
                  <div className="flex justify-end gap-2">
                      <Button variant="outline" className="rounded-lg" onClick={() => handleOpenCatDialog(null)}><Plus className="mr-2 h-4 w-4"/>Category</Button>
                      <Button className="rounded-lg font-semibold" onClick={() => handleOpenDishDialog(null)}><Plus className="mr-2 h-4 w-4"/>Dish</Button>
                  </div>
                  {isLoading ? (
                    <div className="space-y-4">
                      <Skeleton className="h-14 w-full rounded-xl" />
                      <Skeleton className="h-14 w-full rounded-xl" />
                      <Skeleton className="h-14 w-full rounded-xl" />
                    </div>
                  ) : (
                  <Accordion type="multiple" className="w-full space-y-3">
                    {categories.map(category => (
                      <AccordionItem key={category.id} value={category.id} className="border-b-0">
                        <Card className='rounded-xl shadow-sm'>
                          <div className="flex items-center w-full p-1">
                            <AccordionTrigger className="font-semibold flex-1 text-base p-3 hover:no-underline">
                              {category.name}
                            </AccordionTrigger>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg mr-2">
                                  <MoreVertical className="h-5 w-5" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent onClick={(e) => e.stopPropagation()}>
                                <DropdownMenuItem onClick={() => handleOpenCatDialog(category)}>
                                  <Edit className="mr-2 h-4 w-4" /> Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleDeleteCategoryClick(category)} className="text-destructive">
                                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                          <AccordionContent>
                            <div className="space-y-2 px-4 pb-4">
                              {dishes.filter(d => d.categoryId === category.id).map(dish => (
                                <div key={dish.id} className="flex items-center justify-between text-sm p-2 rounded-lg bg-background">
                                  <span className='font-medium'>{dish.name}</span>
                                  <div className="flex items-center gap-1">
                                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleOpenDishDialog(dish)}><Edit className="h-4 w-4" /></Button>
                                     <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader><AlertDialogTitle>Delete Dish?</AlertDialogTitle><AlertDialogDescription>Are you sure you want to delete "{dish.name}"?</AlertDialogDescription></AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction className='bg-destructive hover:bg-destructive/90' onClick={() => deleteDish(dish.id)}>Delete</AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                  </div>
                                </div>
                              ))}
                               {dishes.filter(d => d.categoryId === category.id).length === 0 && <p className="text-xs text-muted-foreground px-2">No dishes in this category.</p>}
                            </div>
                          </AccordionContent>
                        </Card>
                      </AccordionItem>
                    ))}
                  </Accordion>
                  )}
                </div>
            </ScrollArea>
          </div>
        </SheetContent>
      </Sheet>

      <AlertDialog open={isDeleteCatAlertOpen} onOpenChange={setDeleteCatAlertOpen}>
        <AlertDialogContent>
            <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This will delete the category "{categoryToDelete?.name}" and all dishes within it. This action cannot be undone.</AlertDialogDescription></AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction className='bg-destructive hover:bg-destructive/90' onClick={confirmDeleteCategory}>Delete</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isCatDialogOpen} onOpenChange={setCatDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCategory ? 'Edit' : 'Add'} Category</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="cat-name" className='font-semibold'>Category Name</Label>
            <Input id="cat-name" value={catName} onChange={(e) => setCatName(e.target.value)} className='h-11 rounded-lg mt-2' />
          </div>
          <DialogFooter>
            <DialogClose asChild><Button variant="outline" className='h-11 rounded-lg'>Cancel</Button></DialogClose>
            <Button onClick={handleSaveCategory} className='h-11 rounded-lg font-semibold'>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <Dialog open={isDishDialogOpen} onOpenChange={setDishDialogOpen}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle>{editingDish ? 'Edit' : 'Add'} Dish</DialogTitle>
              </DialogHeader>
              <div className="py-4 space-y-4">
                  <div>
                      <Label htmlFor="dish-name" className='font-semibold'>Dish Name</Label>
                      <Input id="dish-name" value={dishName} onChange={(e) => setDishName(e.target.value)} className='h-11 rounded-lg mt-2' />
                  </div>
                  <div>
                      <Label htmlFor="dish-cat" className='font-semibold'>Category</Label>
                      <Select value={dishCategory} onValueChange={setDishCategory}>
                          <SelectTrigger id="dish-cat" className='h-11 rounded-lg mt-2'><SelectValue placeholder="Select a category" /></SelectTrigger>
                          <SelectContent>
                              {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                          </SelectContent>
                      </Select>
                  </div>
              </div>
              <DialogFooter>
                  <DialogClose asChild><Button variant="outline" className='h-11 rounded-lg'>Cancel</Button></DialogClose>
                  <Button onClick={handleSaveDish} className='h-11 rounded-lg font-semibold'>Save</Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>
    </>
  );
}
