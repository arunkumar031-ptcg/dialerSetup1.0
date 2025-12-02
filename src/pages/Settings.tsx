import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { updateTwilioSettings, removeAssociate } from '@/store/slices/settingsSlice';
import { Plus, Trash2 } from 'lucide-react';

export default function Settings() {
  const dispatch = useAppDispatch();
  const { twilioSettings, associates } = useAppSelector(state => state.settings);
  
  const [accountSid, setAccountSid] = useState(twilioSettings.accountSid);
  const [authToken, setAuthToken] = useState(twilioSettings.authToken);
  const [phoneNumber, setPhoneNumber] = useState(twilioSettings.phoneNumber);

  const handleSaveTwilio = () => {
    dispatch(updateTwilioSettings({ accountSid, authToken, phoneNumber }));
  };

  return (
    <div className="p-6">
      <h1 className="mb-6 text-3xl font-bold">Settings</h1>

      <Tabs defaultValue="twilio" className="space-y-4">
        <TabsList>
          <TabsTrigger value="twilio">Twilio Configuration</TabsTrigger>
          <TabsTrigger value="associates">Associates</TabsTrigger>
          <TabsTrigger value="users">VA Users</TabsTrigger>
        </TabsList>

        <TabsContent value="twilio">
          <Card>
            <CardHeader>
              <CardTitle>Twilio Settings</CardTitle>
              <CardDescription>
                Configure your Twilio account credentials and phone numbers
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="accountSid">Account SID</Label>
                <Input
                  id="accountSid"
                  value={accountSid}
                  onChange={(e) => setAccountSid(e.target.value)}
                  placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="authToken">Auth Token</Label>
                <Input
                  id="authToken"
                  type="password"
                  value={authToken}
                  onChange={(e) => setAuthToken(e.target.value)}
                  placeholder="••••••••••••"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Twilio Phone Number</Label>
                <Input
                  id="phoneNumber"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+15550001234"
                />
              </div>

              <Button onClick={handleSaveTwilio}>Save Twilio Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="associates">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Associates</CardTitle>
                <CardDescription>
                  Manage associates who can be connected to calls
                </CardDescription>
              </div>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Add Associate
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {associates.map((associate) => (
                  <div
                    key={associate.id}
                    className="flex items-center justify-between border-b border-border pb-4 last:border-0"
                  >
                    <div className="flex-1">
                      <p className="font-medium">{associate.name}</p>
                      <p className="text-sm text-muted-foreground">{associate.phone}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge
                        variant={associate.status === 'Available' ? 'outline' : 'secondary'}
                        className={
                          associate.status === 'Available'
                            ? 'border-success/20 bg-success/10 text-success'
                            : 'border-warning/20 bg-warning/10 text-warning'
                        }
                      >
                        {associate.status}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => dispatch(removeAssociate(associate.id))}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>VA Users</CardTitle>
              <CardDescription>
                Manage virtual assistant users who have access to the CRM
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">User management coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
